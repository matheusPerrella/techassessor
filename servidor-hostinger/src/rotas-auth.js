import express from 'express';
import {randomUUID} from 'node:crypto';
import {cfg} from './config.js';
import {q, um, tx} from './db.js';
import {sha256, token, decifrarTexto, falha} from './util.js';
import {gerarHash, conferirSenha, problemaSenha, senhaVazada, conferirTotp, hashCodigo, normCodigo} from './senhas.js';
import {auditar, alertar, contar, espiar} from './auditoria.js';
import {limite, criarSessao, promoverSessao, apagarSessaoCookie, garantirCsrf, exigirSessao, suspeita} from './seguranca.js';
import {enviarEmail} from './email.js';

export const r = express.Router();
r.use(express.json({limit: '16kb'}));

const txt = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
export const normLogin = v => txt(v, 254).toLowerCase();
export const emailOk = e => typeof e === 'string' && e.length <= 254 && /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i.test(e);
export const usuarioOk = u => /^[a-z0-9._-]{3,30}$/.test(u);
const minutos = ms => Math.max(1, Math.ceil(ms / 60000));

// bloqueio temporário também para nomes de conta que não existem, para não revelar quais existem
const falhasNome = new Map();
function nomeTravado(k) { const f = falhasNome.get(k); return f && f.ate > Date.now() ? f.ate - Date.now() : 0; }
function falhaNome(k) {
  const f = falhasNome.get(k) || {n: 0, ate: 0}; f.n++;
  if (f.n >= 5) f.ate = Date.now() + Math.min(15 * 2 ** (f.n - 5), 1440) * 60000;
  falhasNome.set(k, f);
}
setInterval(() => { const agora = Date.now(); for (const [k, f] of falhasNome) if (f.ate < agora - 86400000) falhasNome.delete(k); }, 3600000).unref();

r.get('/estado', (req, res) => {
  garantirCsrf(req, res);
  res.json({logado: !!req.sessao, etapa: req.sessao ? req.sessao.etapa : null, cadastro: cfg.cadastroAberto, expirou: !!req.sessaoExpirou});
});

// ---------- entrar ----------
r.post('/entrar', limite('entrar', 10, 60000), limite('entrar-hora', 60, 3600000), async (req, res) => {
  const login = normLogin(req.body.login), senha = typeof req.body.senha === 'string' ? req.body.senha : '';
  if (!login || !senha) falha(400, 'invalid_argument', 'Preencha usuário e senha.');
  if (senha.length > 200) falha(400, 'invalid_argument', 'Usuário ou senha incorretos.');
  // muitas falhas vindas do mesmo IP: segura por 15 minutos
  if (espiar('ipfalha:' + req.ipCliente, 15 * 60000) >= 30) {
    falha(429, 'rate_limited', 'Muitas tentativas a partir desta rede. Espere 15 minutos e tente de novo.');
  }
  const u = await um('SELECT * FROM usuarios WHERE usuario = $1 OR email = $1', [login]);
  const travado = u ? (u.bloqueado_ate && Date.parse(u.bloqueado_ate) > Date.now() ? Date.parse(u.bloqueado_ate) - Date.now() : 0) : nomeTravado(login);
  if (travado) {
    await auditar({req, ator: u, categoria: 'seguranca', acao: 'login.bloqueado', alvoTipo: 'usuario', alvoId: u && u.id});
    falha(429, 'rate_limited', `Muitas tentativas erradas. Espere ${minutos(travado)} minuto(s) e tente de novo.`);
  }
  const ok = await conferirSenha(senha, u && u.senha_hash);
  if (!ok) {
    if (u) {
      const n = u.falhas_login + 1, trava = n >= 5 ? Math.min(15 * 2 ** (n - 5), 1440) : 0;
      await q(`UPDATE usuarios SET falhas_login = $2, bloqueado_ate = CASE WHEN $3 > 0 THEN NOW(3) + INTERVAL $3 MINUTE ELSE bloqueado_ate END WHERE id = $1`, [u.id, n, trava]);
      if (n === 5) alertar('forca_bruta', 'aviso', `A conta ${u.usuario} foi travada por 15 minutos depois de 5 senhas erradas.`).catch(() => {});
    } else falhaNome(login);
    const nip = contar('ipfalha:' + req.ipCliente, 15 * 60000);
    if (nip === 20) alertar('forca_bruta', 'critico', `20 senhas erradas vindas do IP ${req.ipCliente} em 15 minutos.`).catch(() => {});
    suspeita(req, 'login');
    await auditar({req, ator: u, categoria: 'seguranca', acao: 'login.falha', alvoTipo: 'usuario', alvoId: u && u.id, detalhes: {conta_existe: !!u}});
    falha(401, 'credenciais', 'Usuário ou senha incorretos.');
  }
  if (u.situacao === 'bloqueado') {
    await auditar({req, ator: u, categoria: 'seguranca', acao: 'login.conta_bloqueada', alvoTipo: 'usuario', alvoId: u.id});
    falha(403, 'bloqueado', 'Sua conta está bloqueada. Fale com o administrador.');
  }
  if (u.situacao === 'pendente') falha(403, 'pendente', 'Confirme seu e-mail antes de entrar. Procure a mensagem que enviamos.');
  await q('UPDATE usuarios SET falhas_login = 0, bloqueado_ate = NULL WHERE id = $1', [u.id]);
  if (req.sessao) await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'novo_login' WHERE id = $1 AND encerrada_em IS NULL`, [req.sessao.id]);
  const etapa = u.totp_ativo ? '2fa' : u.papel === 'admin' ? 'config2fa' : 'ok';
  await criarSessao(req, res, u.id, etapa);
  if (etapa === 'ok') {
    await q('UPDATE usuarios SET ultimo_login = NOW(3) WHERE id = $1', [u.id]);
    await auditar({req, ator: u, categoria: 'seguranca', acao: 'login.sucesso', alvoTipo: 'usuario', alvoId: u.id});
  }
  res.json({proximo: etapa === 'ok' ? 'app' : etapa});
});

// ---------- segundo fator ----------
r.post('/2fa', limite('2fa', 10, 60000), async (req, res) => {
  if (!req.sessao || req.sessao.etapa !== '2fa') falha(401, 'unauthenticated', 'Entre com usuário e senha primeiro.');
  const u = await um('SELECT * FROM usuarios WHERE id = $1', [req.usuario.id]);
  const codigo = txt(req.body.codigo, 40);
  let passo = null, recuperacao = false;
  if (/^\d{3}\s?\d{3}$/.test(codigo)) {
    passo = conferirTotp(decifrarTexto(u.totp_cifrado, u.totp_chave, 'totp:' + u.id), codigo, u.totp_ultimo_passo);
  } else if (normCodigo(codigo).length === 10) {
    const usado = await q('UPDATE codigos_recuperacao SET usado_em = NOW(3) WHERE usuario_id = $1 AND codigo_hash = $2 AND usado_em IS NULL', [u.id, hashCodigo(codigo)]);
    recuperacao = usado.rowCount > 0;
  }
  if (passo == null && !recuperacao) {
    const n = req.sessao.tentativas2fa + 1;
    await q('UPDATE sessoes SET tentativas_2fa = $2 WHERE id = $1', [req.sessao.id, n]);
    await auditar({req, ator: u, categoria: 'seguranca', acao: '2fa.falha', alvoTipo: 'usuario', alvoId: u.id});
    suspeita(req, '2fa');
    if (n >= 5) {
      await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = '2fa_falhou' WHERE id = $1`, [req.sessao.id]);
      apagarSessaoCookie(res);
      alertar('forca_bruta', 'aviso', `5 códigos de verificação errados para a conta ${u.usuario}.`).catch(() => {});
      falha(401, 'unauthenticated', 'Muitos códigos errados. Entre de novo com usuário e senha.');
    }
    falha(401, 'codigo', 'Código incorreto. Confira o app autenticador e tente de novo.');
  }
  if (passo != null) await q('UPDATE usuarios SET totp_ultimo_passo = $2 WHERE id = $1', [u.id, passo]);
  await q('UPDATE usuarios SET ultimo_login = NOW(3) WHERE id = $1', [u.id]);
  await promoverSessao(req, res, 'ok');
  await auditar({req, ator: u, categoria: 'seguranca', acao: 'login.sucesso', alvoTipo: 'usuario', alvoId: u.id, detalhes: {segundo_fator: recuperacao ? 'codigo_recuperacao' : 'app'}});
  let restantes = null;
  if (recuperacao) restantes = +(await um('SELECT count(*) AS n FROM codigos_recuperacao WHERE usuario_id = $1 AND usado_em IS NULL', [u.id])).n;
  res.json({proximo: 'app', codigosRestantes: restantes});
});

// ---------- sair ----------
r.post('/sair', async (req, res) => {
  if (req.sessao) {
    await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'saiu' WHERE id = $1 AND encerrada_em IS NULL`, [req.sessao.id]);
    await auditar({req, categoria: 'seguranca', acao: 'logout', alvoTipo: 'sessao', alvoId: req.sessao.id});
  }
  apagarSessaoCookie(res);
  res.json({ok: true});
});

// ---------- tela bloqueada: confirma a senha de novo ----------
r.post('/desbloquear', exigirSessao, limite('desbloquear', 10, 60000), async (req, res) => {
  const u = await um('SELECT * FROM usuarios WHERE id = $1', [req.usuario.id]);
  if (await conferirSenha(typeof req.body.senha === 'string' ? req.body.senha.slice(0, 200) : '', u.senha_hash)) {
    await q('UPDATE usuarios SET falhas_login = 0 WHERE id = $1', [u.id]);
    return res.json({ok: true});
  }
  const n = u.falhas_login + 1;
  await q('UPDATE usuarios SET falhas_login = $2 WHERE id = $1', [u.id, n]);
  await auditar({req, categoria: 'seguranca', acao: 'desbloqueio.falha', alvoTipo: 'usuario', alvoId: u.id});
  if (n >= 5) {
    await q(`UPDATE usuarios SET bloqueado_ate = NOW(3) + INTERVAL 15 MINUTE WHERE id = $1`, [u.id]);
    await q(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'senha_errada' WHERE usuario_id = $1 AND encerrada_em IS NULL`, [u.id]);
    apagarSessaoCookie(res);
    falha(401, 'unauthenticated', 'Muitas senhas erradas. Por segurança, você saiu da conta. Espere 15 minutos para entrar de novo.');
  }
  falha(401, 'credenciais', 'Senha incorreta.');
});

// ---------- cadastro aberto (só se ALLOW_SIGNUP=true) ----------
r.post('/cadastro', limite('cadastro', 5, 3600000), async (req, res) => {
  if (!cfg.cadastroAberto) falha(404, 'not_found', 'Não encontrado.');
  const nome = txt(req.body.nome, 80).replace(/\s+/g, ' '), usuario = normLogin(req.body.usuario), email = normLogin(req.body.email), senha = typeof req.body.senha === 'string' ? req.body.senha : '';
  if (!nome || nome.length > 60) falha(400, 'invalid_argument', 'Preencha seu nome (até 60 letras).');
  if (!usuarioOk(usuario)) falha(400, 'invalid_argument', 'O usuário precisa ter de 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado.');
  if (!emailOk(email)) falha(400, 'invalid_argument', 'Confira o e-mail.');
  const p = problemaSenha(senha, {usuario, email, nome}); if (p) falha(400, 'invalid_argument', p);
  if (await senhaVazada(senha)) falha(400, 'invalid_argument', 'Essa senha já apareceu em vazamentos de dados na internet. Escolha outra.');
  if (await um('SELECT 1 FROM usuarios WHERE usuario = $1', [usuario])) falha(409, 'invalid_argument', 'Esse usuário já existe. Escolha outro.');
  const resposta = {ok: true, msg: 'Enviamos um link de confirmação para o seu e-mail. Ele vale por 24 horas.'};
  if (await um('SELECT 1 FROM usuarios WHERE email = $1', [email])) {
    // não revela que o e-mail já tem conta: avisa o dono do e-mail
    await enviarEmail(email, 'Tentativa de cadastro com seu e-mail', `Alguém tentou criar uma conta no controle financeiro com este e-mail, que já tem conta.\nSe foi você, entre em ${cfg.origem}/login ou use "Esqueci a senha".\nSe não foi você, pode ignorar esta mensagem.`);
    return res.json(resposta);
  }
  const h = await gerarHash(senha), tok = token(32);
  const u = await tx(async c => {
    const u = {id: randomUUID(), usuario};
    await c.query(`INSERT INTO usuarios (id, usuario, email, nome, senha_hash, situacao, senha_trocada_em) VALUES ($1,$2,$3,$4,$5,'pendente', NOW(3))`, [u.id, usuario, email, nome, h]);
    await c.query(`INSERT INTO tokens (usuario_id, tipo, token_hash, expira_em) VALUES ($1, 'email', $2, NOW(3) + INTERVAL 24 HOUR)`, [u.id, sha256(tok)]);
    return u;
  });
  await enviarEmail(email, 'Confirme seu e-mail', `Olá, ${nome}.\n\nPara ativar sua conta no controle financeiro, abra este link em até 24 horas:\n${cfg.origem}/confirmar#t=${tok}\n\nSe você não pediu esta conta, ignore esta mensagem.`);
  await auditar({req, ator: u, categoria: 'seguranca', acao: 'conta.criada', alvoTipo: 'usuario', alvoId: u.id});
  res.json(resposta);
});

async function usarToken(c, tok, tipos) {
  if (typeof tok !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(tok)) return null;
  const t = (await c.query('SELECT t.*, u.usuario, u.email, u.nome, u.situacao FROM tokens t JOIN usuarios u ON u.id = t.usuario_id WHERE t.token_hash = $1 FOR UPDATE', [sha256(tok)])).rows[0];
  if (!t || !tipos.includes(t.tipo) || t.usado_em || Date.parse(t.expira_em) < Date.now()) return null;
  await c.query('UPDATE tokens SET usado_em = NOW(3) WHERE id = $1', [t.id]);
  return t;
}

r.post('/confirmar', limite('confirmar', 10, 600000), async (req, res) => {
  const t = await tx(async c => {
    const t = await usarToken(c, req.body.token, ['email']);
    if (t) await c.query(`UPDATE usuarios SET situacao = 'ativo', atualizado_em = NOW(3) WHERE id = $1 AND situacao = 'pendente'`, [t.usuario_id]);
    return t;
  });
  if (!t) { suspeita(req, 'token'); falha(400, 'token', 'Este link não vale mais. Ele pode ter expirado ou já ter sido usado.'); }
  await auditar({req, ator: {id: t.usuario_id, usuario: t.usuario}, categoria: 'seguranca', acao: 'email.confirmado', alvoTipo: 'usuario', alvoId: t.usuario_id});
  res.json({ok: true});
});

// ---------- esqueci a senha ----------
r.post('/esqueci', limite('esqueci', 5, 900000), async (req, res) => {
  const t0 = Date.now(), email = normLogin(req.body.email);
  if (!emailOk(email)) falha(400, 'invalid_argument', 'Confira o e-mail.');
  const resposta = {ok: true, msg: 'Se esse e-mail tiver uma conta, enviamos um link para criar uma senha nova. Ele vale por 30 minutos.'};
  if (contar('esqueci:' + email, 3600000) <= 3) {
    const u = await um(`SELECT id, usuario, nome, email FROM usuarios WHERE email = $1 AND situacao = 'ativo'`, [email]);
    if (u) {
      const tok = token(32);
      await tx(async c => {
        await c.query(`UPDATE tokens SET usado_em = NOW(3) WHERE usuario_id = $1 AND tipo = 'senha' AND usado_em IS NULL`, [u.id]);
        await c.query(`INSERT INTO tokens (usuario_id, tipo, token_hash, expira_em) VALUES ($1, 'senha', $2, NOW(3) + INTERVAL 30 MINUTE)`, [u.id, sha256(tok)]);
      });
      await enviarEmail(u.email, 'Criar uma senha nova', `Olá, ${u.nome}.\n\nRecebemos um pedido para trocar a senha da sua conta (${u.usuario}). Para criar uma senha nova, abra este link em até 30 minutos:\n${cfg.origem}/redefinir#t=${tok}\n\nO link só funciona uma vez. Se não foi você, ignore esta mensagem: sua senha continua a mesma.`);
      await auditar({req, ator: u, categoria: 'seguranca', acao: 'senha.recuperacao_pedida', alvoTipo: 'usuario', alvoId: u.id});
    }
  }
  // responde sempre no mesmo tempo, exista ou não a conta
  await new Promise(ok => setTimeout(ok, Math.max(0, 700 - (Date.now() - t0))));
  res.json(resposta);
});

r.post('/redefinir', limite('redefinir', 10, 900000), async (req, res) => {
  const senha = typeof req.body.senha === 'string' ? req.body.senha : '';
  const r1 = await tx(async c => {
    const t = await usarToken(c, req.body.token, ['senha', 'convite']);
    if (!t) return null;
    const p = problemaSenha(senha, t); if (p) falha(400, 'invalid_argument', p);
    if (await senhaVazada(senha)) falha(400, 'invalid_argument', 'Essa senha já apareceu em vazamentos de dados na internet. Escolha outra.');
    await c.query(`UPDATE usuarios SET senha_hash = $2, senha_trocada_em = NOW(3), falhas_login = 0, bloqueado_ate = NULL, atualizado_em = NOW(3),
      situacao = CASE WHEN $3 AND situacao = 'pendente' THEN 'ativo' ELSE situacao END WHERE id = $1`, [t.usuario_id, await gerarHash(senha), t.tipo === 'convite']);
    await c.query(`UPDATE tokens SET usado_em = NOW(3) WHERE usuario_id = $1 AND tipo = 'senha' AND usado_em IS NULL`, [t.usuario_id]);
    await c.query(`UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = 'senha_redefinida' WHERE usuario_id = $1 AND encerrada_em IS NULL`, [t.usuario_id]);
    return t;
  });
  if (!r1) { suspeita(req, 'token'); falha(400, 'token', 'Este link não vale mais. Ele pode ter expirado ou já ter sido usado. Peça um novo em "Esqueci a senha".'); }
  await auditar({req, ator: {id: r1.usuario_id, usuario: r1.usuario}, categoria: 'seguranca', acao: r1.tipo === 'convite' ? 'convite.aceito' : 'senha.redefinida', alvoTipo: 'usuario', alvoId: r1.usuario_id});
  if (r1.tipo === 'senha') enviarEmail(r1.email, 'Sua senha foi trocada', `Olá, ${r1.nome}.\n\nA senha da sua conta (${r1.usuario}) acabou de ser trocada pelo link de recuperação, e todas as sessões abertas foram encerradas.\nSe não foi você, fale com o administrador imediatamente.`).catch(() => {});
  apagarSessaoCookie(res);
  res.json({ok: true});
});
