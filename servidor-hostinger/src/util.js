import crypto from 'node:crypto';
import {cfg} from './config.js';

export const token = (n = 32) => crypto.randomBytes(n).toString('base64url');
export const sha256 = x => crypto.createHash('sha256').update(x).digest();
export const iguais = (a, b) => {
  const x = Buffer.from(String(a ?? '')), y = Buffer.from(String(b ?? ''));
  return x.length === y.length && x.length > 0 && crypto.timingSafeEqual(x, y);
};

// AES-256-GCM. O "aad" amarra o texto cifrado ao dono e ao caminho: copiar a linha para outro usuário não funciona.
export function cifrar(obj, aad) {
  const iv = crypto.randomBytes(12), k = cfg.chaves.mapa.get(cfg.chaves.ativa);
  const c = crypto.createCipheriv('aes-256-gcm', k, iv);
  c.setAAD(Buffer.from(aad));
  const corpo = Buffer.concat([c.update(Buffer.from(JSON.stringify(obj))), c.final()]);
  return {dados: Buffer.concat([iv, c.getAuthTag(), corpo]), chave: cfg.chaves.ativa};
}
export function decifrar(buf, chave, aad) {
  const k = cfg.chaves.mapa.get(chave);
  if (!k) throw new Error('chave de dados desconhecida: ' + chave);
  const d = crypto.createDecipheriv('aes-256-gcm', k, buf.subarray(0, 12));
  d.setAAD(Buffer.from(aad));
  d.setAuthTag(buf.subarray(12, 28));
  return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString());
}
export const cifrarTexto = (s, aad) => cifrar({s}, aad);
export const decifrarTexto = (buf, chave, aad) => decifrar(buf, chave, aad).s;

// JSON com chaves em ordem fixa, para o encadeamento dos logs dar o mesmo resultado sempre
export function canonico(v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v ?? null);
  if (Array.isArray(v)) return '[' + v.map(canonico).join(',') + ']';
  return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canonico(v[k])).join(',') + '}';
}

// Tira do que vai para logs qualquer coisa que pareça segredo
const SEGREDO = /senha|password|token|secret|segredo|cookie|codigo|code|otp|totp|hash|authorization|chave|key/i;
export function limpar(v, d = 0) {
  if (v === null || typeof v !== 'object') return typeof v === 'string' ? v.slice(0, 300) : v;
  if (d > 4) return '…';
  if (Array.isArray(v)) return v.slice(0, 20).map(x => limpar(x, d + 1));
  const o = {};
  for (const [k, x] of Object.entries(v)) o[k] = SEGREDO.test(k) ? '[omitido]' : limpar(x, d + 1);
  return o;
}

const NIVEIS = {info: 0, aviso: 1, erro: 2}, MINIMO = NIVEIS[process.env.LOG_LEVEL] ?? 0;
export const log = (nivel, msg, extra = {}) => {
  if ((NIVEIS[nivel] ?? 0) < MINIMO) return;
  const linha = {t: new Date().toISOString(), nivel, msg, ...limpar(extra)};
  (nivel === 'erro' ? console.error : console.log)(JSON.stringify(linha));
};

export class Falha extends Error {
  constructor(status, code, msg, extra) { super(msg || code); this.status = status; this.code = code; this.msg = msg; this.extra = extra; }
}
export const falha = (status, code, msg, extra) => { throw new Falha(status, code, msg, extra); };
