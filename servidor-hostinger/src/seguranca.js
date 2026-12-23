import crypto from 'node:crypto';
import {cfg} from './config.js';
import {q, um} from './db.js';
import {randomUUID} from 'node:crypto';
import {sha256, token, iguais, falha, Falha} from './util.js';
import {contar, alertar, auditar} from './auditoria.js';

export const COOKIE_SESSAO = '__Host-sessao';
export const COOKIE_CSRF = '__Host-csrf';

// ---------- headers de segurança ----------
const CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:",
  "font-src 'self'", "connect-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'self'",
  "frame-ancestors 'none'", "manifest-src 'self'", "worker-src 'none'",
  ...(cfg.prod ? ['upgrade-insecure-requests'] : []),
].join('; ');
export function headers(req, res, next) {
  res.setHeader('Content-Security-Policy', CSP);
  if (cfg.prod) res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), browsing-topics=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('X-Request-Id', req.id);
  next();
}

// ---------- IP do cliente (só confia no X-Forwarded-For quando há proxy configurado) ----------
export function ipCliente(req, res, next) {
  req.id = crypto.randomBytes(8).toString('hex');
  req.ipCliente = (req.ip || req.socket.remoteAddress || '').replace(/^::ffff:/, '').slice(0, 64);
  next();
}

// ---------- cookies ----------
export function lerCookies(req, res, next) {
  const o = {};
  for (const p of String(req.headers.cookie || '').split(';')) {
    const i = p.indexOf('=');
    if (i > 0) { const k = p.slice(0, i).trim(); if (!(k in o)) o[k] = p.slice(i + 1).trim(); }
  }
  req.cookies = o;
  next();
}
const opc = (httpOnly, maxAge) => ({httpOnly, secure: true, sameSite: 'strict', path: '/', ...(maxAge != null ? {maxAge} : {})});
export const gravarSessaoCookie = (res, tok) => res.cookie(COOKIE_SESSAO, tok, opc(true, cfg.sessaoMaxHoras * 3600000));
export const apagarSessaoCookie = res => res.clearCookie(COOKIE_SESSAO, opc(true));
export function garantirCsrf(req, res) {
  let t = req.cookies[COOKIE_CSRF];
  if (!t || !/^[A-Za-z0-9_-]{43}$/.test(t)) { t = token(32); res.cookie(COOKIE_CSRF, t, opc(false)); req.cookies[COOKIE_CSRF] = t; }
  return t;
}
export const novoCsrf = (req, res) => { const t = token(32); res.cookie(COOKIE_CSRF, t, opc(false)); req.cookies[COOKIE_CSRF] = t; return t; };

// ---------- CSRF: origem tem que ser a do site e o cabeçalho tem que bater com o cookie ----------
export function csrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origem = req.headers.origin || (req.headers.referer ? (() => { try { return new URL(req.headers.referer).origin; } catch { return ''; } })() : '');
  if (origem !== cfg.origem) return negar(req, res, 'csrf_origem');
  const c = req.cookies[COOKIE_CSRF], h = req.headers['x-csrf-token'];
  if (!iguais(c, h)) return negar(req, res, 'csrf_token');
  next();
}
function negar(req, res, motivo) {
  suspeita(req, 'csrf');
  auditar({req, categoria: 'seguranca', acao: 'acesso.negado', detalhes: {motivo, rota: req.rota}});
  res.status(403).json({code: 'csrf', msg: 'Pedido recusado por segurança. Recarregue a página e tente de novo.'});
}

// ---------- limite de requisições (memória do processo) ----------
const baldes = new Map();
export function limite(nome, max, janelaMs, chave = req => req.ipCliente) {
  return (req, res, next) => {
    const k = nome + ':' + chave(req), agora = Date.now();
    let b = baldes.get(k);
    if (!b || agora - b.ini > janelaMs) { b = {ini: agora, n: 0}; baldes.set(k, b); }
    if (++b.n > max) {
      const espera = Math.ceil((b.ini + janelaMs - agora) / 1000);
      res.setHeader('Retry-After', String(espera));
      if (b.n === max + 1) { suspeita(req, 'limite:' + nome); auditar({req, categoria: 'seguranca', acao: 'limite.excedido', detalhes: {limite: nome}}); }
      return res.status(429).json({code: 'rate_limited', msg: `Muitas tentativas. Espere ${espera > 90 ? Math.ceil(espera / 60) + ' minutos' : espera + ' segundos'} e tente de novo.`, espera});
    }
    next();
  };
}
setInterval(() => { const agora = Date.now(); for (const [k, b] of baldes) if (agora - b.ini > 6 * 3600000) baldes.delete(k); }, 600000).unref();

export function suspeita(req, tipo) {
  const n = contar('susp:' + req.ipCliente, 5 * 60000);
  if (n === 20) alertar('comportamento_suspeito', 'aviso', `Muitos pedidos recusados vindos do IP ${req.ipCliente} em 5 minutos (último: ${tipo}).`).catch(() => {});
}

// ---------- sessão ----------
export async function carregarSessao(req, res, next) {
  req.sessao = null; req.usuario = null;
  const tok = req.cookies[COOKIE_SESSAO];
  if (!tok || tok.length > 100) return next();
  try {
    const s = await um(`SELECT s.id, s.etapa, s.tentativas_2fa, s.criada_em, s.visto_em, s.expira_em, s.encerrada_em,
        u.id AS uid, u.usuario, u.nome, u.email, u.tel, u.foto, u.papel, u.situacao, u.totp_ativo, u.ultimo_login
      FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id WHERE s.token_hash = $1`, [sha256(tok)]);
    if (!s || s.encerrada_em) { apagarSessaoCookie(res); return next(); }
    const agora = Date.now(), inativa = agora - Date.parse(s.visto_em) > cfg.sessaoInativaMin * 60000;
    if (agora > Date.parse(s.expira_em) || inativa || s.situacao !== 'ativo') {
      await q('UPDATE sessoes SET encerrada_em = NOW(3), motivo_fim = $2 WHERE id = $1 AND encerrada_em IS NULL', [s.id, s.situacao !== 'ativo' ? 'conta_bloqueada' : inativa ? 'inatividade' : 'expirou']);
      apagarSessaoCookie(res);
      req.sessaoExpirou = true;
      return next();
    }
    req.sessao = {id: s.id, etapa: s.etapa, tentativas2fa: s.tentativas_2fa, expiraEm: s.expira_em};
    req.usuario = {id: s.uid, usuario: s.usuario, nome: s.nome, email: s.email, tel: s.tel, foto: s.foto || '', papel: s.papel, totp: s.totp_ativo, ultimoLogin: s.ultimo_login};
    // pedidos automáticos (sincronização em segundo plano) não contam como uso: a sessão expira se a pessoa sair de perto
    if (req.headers['x-segundo-plano'] !== '1' && agora - Date.parse(s.visto_em) > 30000) await q('UPDATE sessoes SET visto_em = NOW(3) WHERE id = $1', [s.id]);
    next();
  } catch (e) { next(e); }
}

export async function criarSessao(req, res, usuarioId, etapa) {
  const tok = token(32), dur = etapa === 'ok' ? cfg.sessaoMaxHoras * 3600000 : 10 * 60000;
  await q(`INSERT INTO sessoes (id, usuario_id, token_hash, etapa, expira_em, ip, navegador) VALUES ($1,$2,$3,$4, NOW(3) + INTERVAL $5 SECOND, $6, $7)`,
    [randomUUID(), usuarioId, sha256(tok), etapa, Math.round(dur / 1000), req.ipCliente, String(req.headers['user-agent'] || '').slice(0, 300)]);
  gravarSessaoCookie(res, tok);
  novoCsrf(req, res);
}
// troca o token ao subir de etapa (evita fixação de sessão)
export async function promoverSessao(req, res, etapa) {
  const tok = token(32);
  await q(`UPDATE sessoes SET token_hash = $2, etapa = $3, tentativas_2fa = 0, expira_em = NOW(3) + INTERVAL $4 HOUR, visto_em = NOW(3) WHERE id = $1`, [req.sessao.id, sha256(tok), etapa, cfg.sessaoMaxHoras]);
  gravarSessaoCookie(res, tok);
  novoCsrf(req, res);
}

// ---------- exigências de acesso ----------
export function exigirSessao(req, res, next) {
  if (!req.sessao || req.sessao.etapa !== 'ok') return res.status(401).json({code: 'unauthenticated', msg: req.sessaoExpirou ? 'Sua sessão expirou. Entre de novo.' : 'Entre na sua conta para continuar.'});
  next();
}
export function exigirAdmin(req, res, next) {
  if (!req.sessao || req.sessao.etapa !== 'ok' || req.usuario.papel !== 'admin' || !req.usuario.totp) {
    if (req.usuario) { suspeita(req, 'admin'); auditar({req, categoria: 'seguranca', acao: 'acesso.negado', detalhes: {rota: req.rota, motivo: 'nao_admin'}}); }
    return res.status(404).json({code: 'not_found', msg: 'Não encontrado.'});
  }
  next();
}

export {Falha, falha};
