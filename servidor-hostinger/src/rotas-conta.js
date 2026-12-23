import express from 'express';
import QRCode from 'qrcode';
import {cfg} from './config.js';
import {q, um, tx} from './db.js';
import {cifrarTexto, decifrarTexto, falha} from './util.js';
import {gerarHash, conferirSenha, problemaSenha, senhaVazada, novoSegredoTotp, conferirTotp, uriTotp, novosCodigos, hashCodigo} from './senhas.js';
import {auditar} from './auditoria.js';
import {limite, exigirSessao, garantirCsrf, promoverSessao, apagarSessaoCookie} from './seguranca.js';
import {imagemOk} from './validar.js';
import {emailOk} from './rotas-auth.js';
import {enviarEmail} from './email.js';

export const r = express.Router();
const porUsuario = req => req.usuario.id;

// sessão completa, ou a sessão de um administrador que ainda precisa configurar o 2FA
const sessaoOuConfig = (req, res, next) => {
  if (req.sessao && (req.sessao.etapa === 'ok' || req.sessao.etapa === 'config2fa')) return next();
  res.status(401).json({code: 'unauthenticated', msg: req.sessaoExpirou ? 'Sua sessão expirou. Entre de novo.' : 'Entre na sua conta para continuar.'});
};
const pedirSenha = async (req, senha) => {
  const u = await um('SELECT senha_hash FROM usuarios WHERE id = $1', [req.usuario.id]);
  if (!(await conferirSenha(typeof senha === 'string' ? senha.slice(0, 200) : '', u.senha_hash))) {
    await auditar({req, categoria: 'seguranca', acao: 'confirmacao_senha.falha', alvoTipo: 'usuario', alvoId: req.usuario.id});
    falha(401, 'credenciais', 'Senha incorreta.');
  }
};
const publico = (u, s) => ({id: u.id, nome: u.nome, usuario: u.usuario, email: u.email, tel: u.tel, foto: u.foto, papel: u.papel, totp: u.totp, ult: u.ultimoLogin, etapa: s.etapa, expiraEm: s.expiraEm, inativaMin: cfg.sessaoInativaMin, servicos: {b3: !!cfg.brapiToken}});

r.get('/', sessaoOuConfig, (req, res) => { garantirCsrf(req, res); res.json(publico(req.usuario, req.sessao)); });

r.patch('/', exigirSessao, limite('conta', 30, 60000, porUsuario), express.json({limit: '200kb'}), async (req, res) => {
  const b = req.body || {}, antes = {}, depois = {}, sets = [], vals = [req.usuario.id];
  if (b.nome !== undefined) { const n = typeof b.nome === 'string' ? b.nome.trim().replace(/\s+/g, ' ') : ''; if (!n || n.length > 60) falha(400, 'invalid_argument', 'Preencha o nome (até 60 letras).'); vals.push(n); sets.push(`nome = $${vals.length}`); antes.nome = req.usuario.nome; depois.nome = n; }
  if (b.tel !== undefined) { const t = typeof b.tel === 'string' ? b.tel.trim() : ''; if (t && !/^[+()\d\s-]{8,25}$/.test(t)) falha(400, 'invalid_argument', 'Confira o telefone.'); vals.push(t); sets.push(`tel = $${vals.length}`); depois.tel = t ? 'alterado' : 'removido'; }
  if (b.foto !== undefined) { const f = b.foto || ''; if (f && !imagemOk(f, 110000)) falha(400, 'invalid_argument', 'Use uma foto PNG, JPEG ou WEBP de até 100 KB.'); vals.push(f); sets.push(`foto = $${vals.length}`); depois.foto = f ? 'alterada' : 'removida'; }
  if (!sets.length) return res.json({ok: true});
  await q(`UPDATE usuarios SET ${sets.join(', ')}, atualizado_em = NOW(3) WHERE id = $1`, vals);
  await auditar({req, categoria: 'seguranca', acao: 'conta.dados_alterados', alvoTipo: 'usuario', alvoId: req.usuario.id, detalhes: {antes, depois}});
  res.json({ok: true});
});

r.post('/email', exigirSessao, limite('conta-email', 5, 3600000, porUsuario), express.json({limit: '8kb'}), async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!emailOk(email)) falha(400, 'invalid_argument', 'Confira o e-mail.');
  await pedirSenha(req, req.body.senha);
  if (await um('SELECT 1 FROM usuarios WHERE email = $1 AND id <> $2', [email, req.usuario.id])) falha(409, 'invalid_argument', 'Esse e-mail não pode ser usado. Escolha outro.');
  const antigo = req.usuario.email;
  await q('UPDATE usuarios SET email = $2, atualizado_em = NOW(3) WHERE id = $1', [req.usuario.id, email]);
  await auditar({req, categoria: 'seguranca', acao: 'conta.email_alterado', alvoTipo: 'usuario', alvoId: req.usuario.id});
  enviarEmail(antigo, 'O e-mail da sua conta foi trocado', `Olá, ${req.usuario.nome}.\n\nO e-mail da sua conta (${req.usuario.usuario}) foi trocado para ${email}.\nSe não foi você, fale com o administrador imediatamente.`).catch(() => {});
  res.json({ok: true});
});

r.post('/senha', exigirSessao, limite('conta-senha', 5, 900000, porUsuario), express.json({limit: '8kb'}), async (req, res) => {
  const nova = typeof req.body.nova === 'string' ? req.body.nova : '';
  await pedirSenha(req, req.body.atual);
  const p = problemaSenha(nova, req.usuario); if (p) falha(400, 'invalid_argument', p);
  if (await senhaVazada(nova)) falha(400, 'invalid_argument', 'Essa senha já apareceu em vazamentos de dados na internet. Escolha outra.');
  await q('UPDATE usuarios SET senha_hash = $2, senha_trocada_em = NOW(3), atualizado_em = NOW(3) WHERE id = $1', [req.usuario.id, await gerarHash(nova)]);
  const n = await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'senha_trocada' WHERE usuario_id = $1 AND id <> $2 AND encerrada_em IS NULL`, [req.usuario.id, req.sessao.id]);
  await promoverSessao(req, res, 'ok');
  await auditar({req, categoria: 'seguranca', acao: 'senha.trocada', alvoTipo: 'usuario', alvoId: req.usuario.id, detalhes: {outras_sessoes_encerradas: n.rowCount}});
  enviarEmail(req.usuario.email, 'Sua senha foi trocada', `Olá, ${req.usuario.nome}.\n\nA senha da sua conta (${req.usuario.usuario}) acabou de ser trocada. As outras sessões abertas foram encerradas.\nSe não foi você, use "Esqueci a senha" e fale com o administrador.`).catch(() => {});
  res.json({ok: true, outrasEncerradas: n.rowCount});
});

// ---------- sessões ----------
r.get('/sessoes', exigirSessao, async (req, res) => {
  const {rows} = await q(`SELECT id, criada_em, visto_em, ip, navegador FROM sessoes WHERE usuario_id = $1 AND encerrada_em IS NULL AND etapa = 'ok' AND expira_em > NOW(3) AND visto_em > NOW(3) - INTERVAL $2 MINUTE ORDER BY visto_em DESC LIMIT 50`, [req.usuario.id, cfg.sessaoInativaMin]);
  res.json({sessoes: rows.map(s => ({id: s.id, criada: s.criada_em, visto: s.visto_em, ip: s.ip, navegador: s.navegador, atual: s.id === req.sessao.id}))});
});
r.post('/sessoes/:id/encerrar', exigirSessao, async (req, res) => {
  if (!/^[0-9a-f-]{36}$/.test(req.params.id)) falha(404, 'not_found', 'Sessão não encontrada.');
  // o WHERE com usuario_id impede encerrar a sessão de outra pessoa trocando o id
  const s = await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'encerrada_pelo_usuario' WHERE id = $1 AND usuario_id = $2 AND encerrada_em IS NULL`, [req.params.id, req.usuario.id]);
  if (!s.rowCount) falha(404, 'not_found', 'Sessão não encontrada.');
  await auditar({req, categoria: 'seguranca', acao: 'sessao.encerrada', alvoTipo: 'sessao', alvoId: req.params.id});
  if (req.params.id === req.sessao.id) apagarSessaoCookie(res);
  res.json({ok: true});
});
r.post('/sessoes/encerrar-outras', exigirSessao, async (req, res) => {
  const s = await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'encerrada_pelo_usuario' WHERE usuario_id = $1 AND id <> $2 AND encerrada_em IS NULL`, [req.usuario.id, req.sessao.id]);
  await auditar({req, categoria: 'seguranca', acao: 'sessao.encerrar_outras', alvoTipo: 'usuario', alvoId: req.usuario.id, detalhes: {encerradas: s.rowCount}});
  res.json({ok: true, encerradas: s.rowCount});
});

// ---------- verificação em duas etapas (2FA) ----------
r.post('/2fa/iniciar', sessaoOuConfig, limite('2fa-config', 10, 600000, porUsuario), express.json({limit: '8kb'}), async (req, res) => {
  if (req.sessao.etapa === 'ok') await pedirSenha(req, req.body.senha);
  const seg = novoSegredoTotp(), {dados, chave} = cifrarTexto(seg, 'totp:' + req.usuario.id);
  // o id da chave de criptografia vai nos 16 primeiros bytes do segredo pendente
  await q('UPDATE usuarios SET totp_pendente = $2 WHERE id = $1', [req.usuario.id, Buffer.concat([Buffer.from(chave.padEnd(16)), dados])]);
  const uri = uriTotp(seg, req.usuario.usuario, 'Controle financeiro');
  const qr = 'data:image/svg+xml;base64,' + Buffer.from(await QRCode.toString(uri, {type: 'svg', margin: 1, errorCorrectionLevel: 'M'})).toString('base64');
  res.json({segredo: seg.match(/.{1,4}/g).join(' '), qr});
});
r.post('/2fa/ativar', sessaoOuConfig, limite('2fa-config', 10, 600000, porUsuario), express.json({limit: '8kb'}), async (req, res) => {
  const u = await um('SELECT totp_pendente FROM usuarios WHERE id = $1', [req.usuario.id]);
  if (!u.totp_pendente) falha(400, 'invalid_argument', 'Comece a configuração de novo.');
  const chave = u.totp_pendente.subarray(0, 16).toString().trim(), seg = decifrarTexto(u.totp_pendente.subarray(16), chave, 'totp:' + req.usuario.id);
  const passo = conferirTotp(seg, req.body.codigo, null);
  if (passo == null) { await auditar({req, categoria: 'seguranca', acao: '2fa.configuracao_falha', alvoTipo: 'usuario', alvoId: req.usuario.id}); falha(400, 'codigo', 'Código incorreto. Confira se o horário do celular está certo e tente de novo.'); }
  const c2 = cifrarTexto(seg, 'totp:' + req.usuario.id), codigos = novosCodigos();
  await tx(async c => {
    await c.query('UPDATE usuarios SET totp_cifrado = $2, totp_chave = $3, totp_ativo = true, totp_pendente = NULL, totp_ultimo_passo = $4, atualizado_em = NOW(3) WHERE id = $1', [req.usuario.id, c2.dados, c2.chave, passo]);
    await c.query('DELETE FROM codigos_recuperacao WHERE usuario_id = $1', [req.usuario.id]);
    for (const k of codigos) await c.query('INSERT INTO codigos_recuperacao (usuario_id, codigo_hash) VALUES ($1, $2)', [req.usuario.id, hashCodigo(k)]);
  });
  if (req.sessao.etapa === 'config2fa') {
    await promoverSessao(req, res, 'ok'); await q('UPDATE usuarios SET ultimo_login = NOW(3) WHERE id = $1', [req.usuario.id]);
    await auditar({req, categoria: 'seguranca', acao: 'login.sucesso', alvoTipo: 'usuario', alvoId: req.usuario.id, detalhes: {segundo_fator: 'configurado_agora'}});
  }
  await auditar({req, categoria: 'seguranca', acao: '2fa.ativado', alvoTipo: 'usuario', alvoId: req.usuario.id});
  enviarEmail(req.usuario.email, 'Verificação em duas etapas ativada', `Olá, ${req.usuario.nome}.\n\nA verificação em duas etapas foi ativada na sua conta (${req.usuario.usuario}).\nSe não foi você, fale com o administrador imediatamente.`).catch(() => {});
  res.json({ok: true, codigos});
});
r.post('/2fa/desativar', exigirSessao, limite('2fa-config', 10, 600000, porUsuario), express.json({limit: '8kb'}), async (req, res) => {
  if (req.usuario.papel === 'admin') falha(403, 'forbidden', 'Administradores precisam manter a verificação em duas etapas ligada.');
  await pedirSenha(req, req.body.senha);
  const u = await um('SELECT totp_cifrado, totp_chave, totp_ultimo_passo FROM usuarios WHERE id = $1 AND totp_ativo', [req.usuario.id]);
  if (!u) return res.json({ok: true});
  if (conferirTotp(decifrarTexto(u.totp_cifrado, u.totp_chave, 'totp:' + req.usuario.id), req.body.codigo, u.totp_ultimo_passo) == null) falha(400, 'codigo', 'Código incorreto.');
  await q('UPDATE usuarios SET totp_ativo = false, totp_cifrado = NULL, totp_pendente = NULL, totp_ultimo_passo = NULL, atualizado_em = NOW(3) WHERE id = $1', [req.usuario.id]);
  await q('DELETE FROM codigos_recuperacao WHERE usuario_id = $1', [req.usuario.id]);
  await auditar({req, categoria: 'seguranca', acao: '2fa.desativado', alvoTipo: 'usuario', alvoId: req.usuario.id});
  enviarEmail(req.usuario.email, 'Verificação em duas etapas desligada', `Olá, ${req.usuario.nome}.\n\nA verificação em duas etapas foi desligada na sua conta (${req.usuario.usuario}).\nSe não foi você, troque a senha e fale com o administrador.`).catch(() => {});
  res.json({ok: true});
});
r.post('/2fa/codigos', exigirSessao, limite('2fa-config', 10, 600000, porUsuario), express.json({limit: '8kb'}), async (req, res) => {
  if (!req.usuario.totp) falha(400, 'invalid_argument', 'Ative a verificação em duas etapas primeiro.');
  await pedirSenha(req, req.body.senha);
  const codigos = novosCodigos();
  await tx(async c => {
    await c.query('DELETE FROM codigos_recuperacao WHERE usuario_id = $1', [req.usuario.id]);
    for (const k of codigos) await c.query('INSERT INTO codigos_recuperacao (usuario_id, codigo_hash) VALUES ($1, $2)', [req.usuario.id, hashCodigo(k)]);
  });
  await auditar({req, categoria: 'seguranca', acao: '2fa.codigos_novos', alvoTipo: 'usuario', alvoId: req.usuario.id});
  res.json({ok: true, codigos});
});
r.get('/2fa', exigirSessao, async (req, res) => {
  const n = await um('SELECT COALESCE(SUM(CASE WHEN usado_em IS NULL THEN 1 ELSE 0 END), 0) AS livres FROM codigos_recuperacao WHERE usuario_id = $1', [req.usuario.id]);
  res.json({ativo: req.usuario.totp, codigosLivres: +n.livres, obrigatorio: req.usuario.papel === 'admin'});
});
