// Área administrativa. Só abre para papel admin com 2FA ativo e sessão que passou pelo 2FA.
// Toda ação fica no registro de auditoria com quem fez, quando, o valor anterior e o novo.
// O administrador NÃO vê os dados financeiros dos usuários: eles ficam cifrados e fora destas rotas.
import express from 'express';
import {randomUUID} from 'node:crypto';
import process from 'node:process';
import {cfg} from './config.js';
import {q, um, tx} from './db.js';
import {sha256, token, falha} from './util.js';
import {auditar, conferirAuditoria} from './auditoria.js';
import {limite, exigirAdmin} from './seguranca.js';
import {normLogin, emailOk, usuarioOk} from './rotas-auth.js';
import {enviarEmail} from './email.js';
import {estado} from './tarefas.js';

export const r = express.Router();
r.use(exigirAdmin);
r.use(limite('admin', 120, 60000, req => req.usuario.id));
r.use(express.json({limit: '16kb'}));

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
async function alvo(id) {
  if (!UUID.test(id)) falha(404, 'not_found', 'Usuário não encontrado.');
  const u = await um('SELECT id, usuario, nome, email, papel, situacao, totp_ativo FROM usuarios WHERE id = $1', [id]);
  if (!u) falha(404, 'not_found', 'Usuário não encontrado.');
  return u;
}
const adm = (req, acao, u, antes, depois, extra = {}) => auditar({req, categoria: 'admin', acao, alvoTipo: 'usuario', alvoId: u.id, detalhes: {usuario_alvo: u.usuario, antes, depois, ...extra}});

// ---------- saúde do sistema ----------
r.get('/saude', async (req, res) => {
  const t0 = process.hrtime.bigint(); let banco = {ok: true};
  try { await q('SELECT 1'); banco.ms = Number(process.hrtime.bigint() - t0) / 1e6; } catch (e) { banco = {ok: false, erro: 'sem conexão'}; }
  const [integ, al, fa, us, se, uso] = await Promise.all([
    q('SELECT nome, ultimo_ok, ultima_falha, erro, falhas_seguidas FROM integracoes ORDER BY nome'),
    q(`SELECT nivel, count(*) AS n FROM alertas WHERE resolvido_em IS NULL GROUP BY nivel`),
    q(`SELECT acao, count(*) AS n FROM auditoria WHERE em > NOW(3) - INTERVAL 24 HOUR AND acao IN ('login.falha','2fa.falha','acesso.negado','limite.excedido','login.bloqueado') GROUP BY acao`),
    q(`SELECT situacao, count(*) AS n FROM usuarios GROUP BY situacao`),
    um(`SELECT count(*) AS n FROM sessoes WHERE encerrada_em IS NULL AND etapa = 'ok' AND expira_em > NOW(3) AND visto_em > NOW(3) - INTERVAL $1 MINUTE`, [cfg.sessaoInativaMin]),
    q(`SELECT chave, vezes FROM uso_diario WHERE dia = UTC_DATE()`),
  ]);
  res.json({
    versao: cfg.versao, node: process.version, noArDesde: estado.inicio, banco,
    integracoes: integ.rows, cotacoesConfiguradas: {brapi: !!cfg.brapiToken, coingecko: true}, usoHoje: uso.rows, limiteDiarioCotacoes: cfg.cotacoesLimiteDia,
    // na Hostinger o backup do banco é automático e fica no hPanel (Sites › Gerenciar › Backups)
    backup: {hospedagem: true, ok: true},
    alertasAbertos: Object.fromEntries(al.rows.map(x => [x.nivel, x.n])),
    falhas24h: Object.fromEntries(fa.rows.map(x => [x.acao, x.n])),
    errosServidor24h: estado.erros.filter(t => Date.now() - t < 86400000).length,
    usuarios: Object.fromEntries(us.rows.map(x => [x.situacao, x.n])), sessoesAtivas: se.n,
    auditoria: estado.auditoria, manutencao: await manutencao(), emailConfigurado: !!cfg.smtp,
  });
});

// ---------- usuários ----------
r.get('/usuarios', async (req, res) => {
  const busca = typeof req.query.busca === 'string' ? req.query.busca.trim().toLowerCase().slice(0, 60) : '';
  const {rows} = await q(`SELECT u.id, u.usuario, u.nome, u.email, u.papel, u.situacao, u.totp_ativo, u.ultimo_login, u.criado_em, u.falhas_login, u.bloqueado_ate,
      (SELECT count(*) FROM sessoes s WHERE s.usuario_id = u.id AND s.encerrada_em IS NULL AND s.etapa = 'ok' AND s.expira_em > NOW(3) AND s.visto_em > NOW(3) - INTERVAL $2 MINUTE) AS sessoes
    FROM usuarios u WHERE $1 = '' OR u.usuario LIKE CONCAT('%', $1, '%') OR u.email LIKE CONCAT('%', $1, '%') OR LOWER(u.nome) LIKE CONCAT('%', $1, '%')
    ORDER BY u.criado_em DESC LIMIT 200`, [busca.replace(/[%_\\]/g, '\\$&'), cfg.sessaoInativaMin]);
  res.json({usuarios: rows});
});

r.post('/usuarios/convidar', limite('admin-convite', 20, 3600000, req => req.usuario.id), async (req, res) => {
  const nome = typeof req.body.nome === 'string' ? req.body.nome.trim().replace(/\s+/g, ' ') : '', usuario = normLogin(req.body.usuario), email = normLogin(req.body.email), papel = req.body.papel === 'admin' ? 'admin' : 'usuario';
  if (!nome || nome.length > 60) falha(400, 'invalid_argument', 'Preencha o nome.');
  if (!usuarioOk(usuario)) falha(400, 'invalid_argument', 'Usuário inválido: de 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado.');
  if (!emailOk(email)) falha(400, 'invalid_argument', 'Confira o e-mail.');
  if (await um('SELECT 1 FROM usuarios WHERE usuario = $1 OR email = $2', [usuario, email])) falha(409, 'invalid_argument', 'Já existe uma conta com esse usuário ou e-mail.');
  const tok = token(32);
  const u = await tx(async c => {
    const u = {id: randomUUID(), usuario};
    await c.query(`INSERT INTO usuarios (id, usuario, email, nome, papel, situacao) VALUES ($1,$2,$3,$4,$5,'pendente')`, [u.id, usuario, email, nome, papel]);
    await c.query(`INSERT INTO tokens (usuario_id, tipo, token_hash, expira_em) VALUES ($1, 'convite', $2, NOW(3) + INTERVAL 72 HOUR)`, [u.id, sha256(tok)]);
    return u;
  });
  const enviado = await enviarEmail(email, 'Convite para o controle financeiro', `Olá, ${nome}.\n\nVocê foi convidado para usar o controle financeiro. Seu usuário é: ${usuario}\nPara criar sua senha, abra este link em até 72 horas:\n${cfg.origem}/redefinir#t=${tok}&convite=1\n${papel === 'admin' ? '\nComo administrador, você vai precisar configurar a verificação em duas etapas no primeiro acesso.\n' : ''}`);
  await adm(req, 'admin.usuario_convidado', u, null, {situacao: 'pendente', papel});
  res.json({ok: true, id: u.id, emailEnviado: enviado});
});

r.post('/usuarios/:id/bloquear', async (req, res) => {
  const u = await alvo(req.params.id);
  if (u.id === req.usuario.id) falha(400, 'invalid_argument', 'Você não pode bloquear a própria conta.');
  const motivo = typeof req.body.motivo === 'string' ? req.body.motivo.slice(0, 200) : '';
  await q(`UPDATE usuarios SET situacao = 'bloqueado', atualizado_em = NOW(3) WHERE id = $1`, [u.id]);
  const s = await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'bloqueado_pelo_admin' WHERE usuario_id = $1 AND encerrada_em IS NULL`, [u.id]);
  await adm(req, 'admin.usuario_bloqueado', u, {situacao: u.situacao}, {situacao: 'bloqueado'}, {motivo, sessoes_encerradas: s.rowCount});
  res.json({ok: true});
});
r.post('/usuarios/:id/desbloquear', async (req, res) => {
  const u = await alvo(req.params.id);
  await q(`UPDATE usuarios SET situacao = CASE WHEN situacao = 'bloqueado' THEN 'ativo' ELSE situacao END, falhas_login = 0, bloqueado_ate = NULL, atualizado_em = NOW(3) WHERE id = $1`, [u.id]);
  const n = await um('SELECT situacao FROM usuarios WHERE id = $1', [u.id]);
  await adm(req, 'admin.usuario_desbloqueado', u, {situacao: u.situacao}, {situacao: n.situacao, tentativas_zeradas: true});
  res.json({ok: true});
});
r.post('/usuarios/:id/encerrar-sessoes', async (req, res) => {
  const u = await alvo(req.params.id);
  const s = await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'encerrada_pelo_admin' WHERE usuario_id = $1 AND encerrada_em IS NULL AND id <> $2`, [u.id, req.sessao.id]);
  await adm(req, 'admin.sessoes_encerradas', u, null, null, {sessoes_encerradas: s.rowCount});
  res.json({ok: true, encerradas: s.rowCount});
});
r.post('/usuarios/:id/papel', async (req, res) => {
  const u = await alvo(req.params.id), papel = req.body.papel;
  if (!['usuario', 'admin'].includes(papel)) falha(400, 'invalid_argument', 'Papel inválido.');
  if (u.papel === papel) return res.json({ok: true});
  if (u.id === req.usuario.id) falha(400, 'invalid_argument', 'Peça a outro administrador para mudar o seu papel.');
  await q('UPDATE usuarios SET papel = $2, atualizado_em = NOW(3) WHERE id = $1', [u.id, papel]);
  // ao virar admin, as sessões abertas caem: no próximo acesso o 2FA é exigido
  await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'papel_alterado' WHERE usuario_id = $1 AND encerrada_em IS NULL`, [u.id]);
  await adm(req, 'admin.papel_alterado', u, {papel: u.papel}, {papel});
  res.json({ok: true});
});
r.post('/usuarios/:id/zerar-2fa', async (req, res) => {
  const u = await alvo(req.params.id);
  if (u.id === req.usuario.id) falha(400, 'invalid_argument', 'Peça a outro administrador para zerar o seu 2FA.');
  await q('UPDATE usuarios SET totp_ativo = false, totp_cifrado = NULL, totp_pendente = NULL, totp_ultimo_passo = NULL, atualizado_em = NOW(3) WHERE id = $1', [u.id]);
  await q('DELETE FROM codigos_recuperacao WHERE usuario_id = $1', [u.id]);
  await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = '2fa_zerado' WHERE usuario_id = $1 AND encerrada_em IS NULL`, [u.id]);
  await adm(req, 'admin.2fa_zerado', u, {totp_ativo: u.totp_ativo}, {totp_ativo: false});
  res.json({ok: true});
});

// ---------- registro de auditoria ----------
r.get('/logs', async (req, res) => {
  const f = [], v = [];
  const add = (sql, val) => { v.push(val); f.push(sql.replace('?', '$' + v.length)); };
  const s = k => typeof req.query[k] === 'string' ? req.query[k].trim().slice(0, 80) : '';
  if (['seguranca', 'admin', 'dados'].includes(s('categoria'))) add('categoria = ?', s('categoria'));
  if (/^[a-z0-9_.]{2,60}$/.test(s('acao'))) add('acao LIKE ?', s('acao') + '%');
  if (s('usuario')) { v.push(normLogin(s('usuario'))); f.push(`(ator = $${v.length} OR alvo_id IN (SELECT id FROM usuarios WHERE usuario = $${v.length}))`); }
  if (/^\d{4}-\d\d-\d\d$/.test(s('de'))) add('em >= CAST(? AS DATE)', s('de'));
  if (/^\d{4}-\d\d-\d\d$/.test(s('ate'))) add('em < CAST(? AS DATE) + INTERVAL 1 DAY', s('ate'));
  const pag = Math.min(Math.max(parseInt(s('pagina') || '1', 10) || 1, 1), 1000);
  const where = f.length ? 'WHERE ' + f.join(' AND ') : '';
  const {rows} = await q(`SELECT id, em, ator, categoria, acao, alvo_tipo, alvo_id, ip, detalhes FROM auditoria ${where} ORDER BY id DESC LIMIT 51 OFFSET ${(pag - 1) * 50}`, v);
  res.json({logs: rows.slice(0, 50), mais: rows.length > 50, pagina: pag});
});
r.get('/logs/conferir', limite('admin-conferir', 6, 600000, req => req.usuario.id), async (req, res) => {
  const out = await conferirAuditoria();
  estado.auditoria = {...out, em: new Date().toISOString()};
  await auditar({req, categoria: 'admin', acao: 'admin.auditoria_conferida', detalhes: {ok: out.ok, conferidas: out.conferidas}});
  res.json(out);
});

// ---------- falhas recentes ----------
r.get('/falhas', async (req, res) => {
  const [porAcao, porIp, porConta, ultimas] = await Promise.all([
    q(`SELECT acao, count(*) AS n FROM auditoria WHERE em > NOW(3) - INTERVAL 7 DAY AND acao IN ('login.falha','2fa.falha','acesso.negado','limite.excedido','login.bloqueado','desbloqueio.falha','confirmacao_senha.falha') GROUP BY acao ORDER BY n DESC`),
    q(`SELECT ip, count(*) AS n, MAX(em) AS ultima FROM auditoria WHERE em > NOW(3) - INTERVAL 24 HOUR AND acao IN ('login.falha','2fa.falha','acesso.negado','limite.excedido') GROUP BY ip ORDER BY n DESC LIMIT 20`),
    q(`SELECT COALESCE(u.usuario, '(conta inexistente)') AS usuario, count(*) AS n, MAX(a.em) AS ultima FROM auditoria a LEFT JOIN usuarios u ON u.id = a.alvo_id WHERE a.em > NOW(3) - INTERVAL 24 HOUR AND a.acao IN ('login.falha','2fa.falha','login.bloqueado') GROUP BY 1 ORDER BY n DESC LIMIT 20`),
    q(`SELECT em, acao, ator, ip, detalhes FROM auditoria WHERE acao IN ('login.falha','2fa.falha','acesso.negado','limite.excedido','login.bloqueado') ORDER BY id DESC LIMIT 50`),
  ]);
  const integ = await q(`SELECT nome, ultima_falha, erro, falhas_seguidas FROM integracoes WHERE ultima_falha IS NOT NULL ORDER BY ultima_falha DESC`);
  res.json({porAcao: porAcao.rows, porIp: porIp.rows, porConta: porConta.rows, ultimas: ultimas.rows, integracoes: integ.rows, errosServidor: estado.erros.slice(-50).map(t => new Date(t).toISOString())});
});

// ---------- alertas ----------
r.get('/alertas', async (req, res) => {
  const {rows} = await q(`SELECT id, em, ultimo_em, nivel, tipo, mensagem, vezes, resolvido_em FROM alertas WHERE ($1 OR resolvido_em IS NULL) ORDER BY resolvido_em IS NOT NULL, ultimo_em DESC LIMIT 100`, [req.query.todos === '1']);
  res.json({alertas: rows});
});
r.post('/alertas/:id/resolver', async (req, res) => {
  if (!/^\d{1,18}$/.test(req.params.id)) falha(404, 'not_found', 'Alerta não encontrado.');
  const a = await um('SELECT tipo, nivel FROM alertas WHERE id = $1 AND resolvido_em IS NULL', [req.params.id]);
  const feito = a && (await q('UPDATE alertas SET resolvido_em = NOW(3), resolvido_por = $2 WHERE id = $1 AND resolvido_em IS NULL', [req.params.id, req.usuario.id])).rowCount;
  if (!feito) falha(404, 'not_found', 'Alerta não encontrado ou já resolvido.');
  await auditar({req, categoria: 'admin', acao: 'admin.alerta_resolvido', alvoTipo: 'alerta', alvoId: req.params.id, detalhes: {tipo: a.tipo, nivel: a.nivel, antes: 'aberto', depois: 'resolvido'}});
  res.json({ok: true});
});

// ---------- modo manutenção ----------
let manut = {t: 0, v: null};
export async function manutencao() {
  if (Date.now() - manut.t < 5000 && manut.v) return manut.v;
  const a = await um(`SELECT valor FROM ajustes WHERE chave = 'manutencao'`);
  manut = {t: Date.now(), v: a ? a.valor : {ligada: false, mensagem: ''}};
  return manut.v;
}
r.get('/manutencao', async (req, res) => res.json(await manutencao()));
r.post('/manutencao', async (req, res) => {
  const novo = {ligada: req.body.ligada === true, mensagem: typeof req.body.mensagem === 'string' ? req.body.mensagem.trim().slice(0, 300) : ''};
  const antes = await manutencao();
  await q(`INSERT INTO ajustes (chave, valor, atualizado_por) VALUES ('manutencao', $1, $2) ON DUPLICATE KEY UPDATE valor = $1, atualizado_em = NOW(3), atualizado_por = $2`, [novo, req.usuario.id]);
  manut = {t: 0, v: null};
  await auditar({req, categoria: 'admin', acao: 'admin.manutencao', alvoTipo: 'sistema', alvoId: 'manutencao', detalhes: {antes, depois: novo}});
  res.json({ok: true});
});
