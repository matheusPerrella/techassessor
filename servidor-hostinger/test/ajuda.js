// Ferramentas dos testes: sobe o servidor numa porta livre e simula navegadores com cookies próprios.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import mysql from 'mysql2/promise';
import {criarApp} from '../src/index.js';
import {cfg} from '../src/config.js';
import {codigoTotp, passoAtual} from '../src/senhas.js';
import {pool, converter, tipo} from '../src/db.js';

export async function subir() {
  const srv = criarApp().listen(0);
  await new Promise(r => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  return {base, fechar: async () => { srv.close(); await pool.end().catch(() => {}); }};
}

let n = 0;
export class Navegador {
  constructor(base, ip) { this.base = base; this.ip = ip || `10.${++n % 250}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`; this.cookies = new Map(); this.origem = cfg.origem; }
  guardar(res) {
    for (const c of res.headers.getSetCookie()) {
      const [par] = c.split(';'), i = par.indexOf('='), k = par.slice(0, i), v = par.slice(i + 1);
      if (/Expires=Thu, 01 Jan 1970/i.test(c) || v === '') this.cookies.delete(k); else this.cookies.set(k, v);
    }
  }
  async req(metodo, url, corpo, extra = {}) {
    const h = {'x-forwarded-for': this.ip, origin: this.origem, cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ')};
    if (this.cookies.has('__Host-csrf') && !extra.semCsrf) h['x-csrf-token'] = this.cookies.get('__Host-csrf');
    Object.assign(h, extra.headers || {});
    if (corpo !== undefined) h['content-type'] = 'application/json';
    const res = await fetch(this.base + url, {method: metodo, headers: h, body: corpo === undefined ? undefined : (typeof corpo === 'string' ? corpo : JSON.stringify(corpo)), redirect: 'manual'});
    this.guardar(res);
    const t = await res.text(); let j = null; try { j = JSON.parse(t); } catch {}
    return {status: res.status, j, t, h: res.headers};
  }
  get(u, e) { return this.req('GET', u, undefined, e); }
  post(u, c = {}, e) { return this.req('POST', u, c, e); }
  async preparar() { await this.get('/api/auth/estado'); return this; }
}

// lê a última mensagem enviada para um e-mail e tira o token do link
export function tokenDoEmail(email, tipo = /redefinir|confirmar/) {
  const dir = cfg.caixaDev, arqs = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
  for (const a of arqs.reverse()) {
    const m = JSON.parse(fs.readFileSync(path.join(dir, a)));
    if (m.para === email && tipo.test(m.texto)) { const t = /#t=([A-Za-z0-9_-]{43})/.exec(m.texto); if (t) return t[1]; }
  }
  return null;
}
export const emailsPara = email => { const dir = cfg.caixaDev; return fs.existsSync(dir) ? fs.readdirSync(dir).map(a => JSON.parse(fs.readFileSync(path.join(dir, a)))).filter(m => m.para === email) : []; };

export const SENHA = 'uma frase bem comprida 2026';
export async function criarUsuario(base, nome) {
  const b = await new Navegador(base).preparar();
  const email = `${nome}@teste.com`;
  const r = await b.post('/api/auth/cadastro', {nome: 'Pessoa ' + nome, usuario: nome, email, senha: SENHA});
  if (r.status !== 200) throw new Error('cadastro falhou: ' + r.t);
  const c = await b.post('/api/auth/confirmar', {token: tokenDoEmail(email, /confirmar/)});
  if (c.status !== 200) throw new Error('confirmação falhou: ' + c.t);
  const l = await b.post('/api/auth/entrar', {login: nome, senha: SENHA});
  if (l.status !== 200) throw new Error('login falhou: ' + l.t);
  return b;
}

// conexão de superusuário só para os testes mexerem no banco por fora (simular invasor, adiantar relógio)
export async function conectar(url) {
  const u = new URL(url);
  const c = await mysql.createConnection({host: u.hostname, port: Number(u.port || 3306), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: 'financas_teste', timezone: 'Z', supportBigNumbers: true, decimalNumbers: true, typeCast: tipo});
  await c.query("SET time_zone = '+00:00'");
  return {
    query: async (texto, params) => { const [sql, v] = converter(texto, params); const [r] = await c.query(sql, v); return Array.isArray(r) ? {rows: r, rowCount: r.length} : {rows: [], rowCount: r.affectedRows}; },
    end: () => c.end(),
  };
}
export async function superusuario(fn) {
  const c = await conectar(process.env.TEST_SUPER_URL);
  try { return await fn(c); } finally { await c.end(); }
}
export const totpAgora = seg => codigoTotp(seg.replace(/\s/g, ''), passoAtual());
export const totpProximo = seg => codigoTotp(seg.replace(/\s/g, ''), passoAtual() + 1);
export const aleatorio = () => crypto.randomBytes(4).toString('hex');
