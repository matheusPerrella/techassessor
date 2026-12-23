// Conexão com o MySQL/MariaDB da hospedagem.
// O resto do código escreve as consultas com $1, $2… (como antes, no PostgreSQL); aqui elas viram "?" do MySQL.
// Nada vindo do usuário entra no texto do SQL: tudo vai como parâmetro.
import mysql from 'mysql2/promise';
import {cfg} from './config.js';

// colunas guardadas como texto JSON que voltam como objeto
const JSON_COLS = new Set(['detalhes', 'valor']);
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d{1,6})?Z$/;

export function tipo(field, next) {
  if (field.type === 'DATETIME' || field.type === 'TIMESTAMP') {
    const v = field.string();
    return v == null ? null : new Date(v.replace(' ', 'T') + 'Z').toISOString();
  }
  if (field.type === 'DATE') return field.string();
  if (field.type === 'TINY' && field.length === 1) { const v = field.string(); return v == null ? null : v === '1'; }
  if (JSON_COLS.has(field.name) && (field.type === 'BLOB' || field.type === 'VAR_STRING' || field.type === 'STRING' || field.type === 'JSON')) {
    const v = field.string('utf8');
    if (v == null) return null;
    try { return JSON.parse(v); } catch { return v; }
  }
  return next();
}

function opcoes() {
  const u = new URL(cfg.bancoUrl);
  if (!/^(mysql|mariadb)$/.test(u.protocol.replace(':', ''))) throw new Error('DATABASE_URL precisa começar com mysql://');
  return {
    // na Hostinger use 127.0.0.1 (com "localhost" o Node tenta IPv6 e o banco recusa)
    host: u.hostname === 'localhost' ? '127.0.0.1' : u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\//, '')),
    connectionLimit: 5, maxIdle: 2, idleTimeout: 60000, connectTimeout: 10000, waitForConnections: true, queueLimit: 50,
    enableKeepAlive: true, timezone: 'Z', charset: 'utf8mb4_bin', decimalNumbers: true, supportBigNumbers: true,
    dateStrings: false, multipleStatements: false, typeCast: tipo,
  };
}

export const pool = mysql.createPool(opcoes());
// cada conexão trabalha em UTC, para as datas gravadas e lidas baterem com o registro de auditoria
const ignorar = () => {};
pool.pool.on('connection', c => {
  c.query("SET time_zone = '+00:00'", ignorar);
  // limite de tempo por consulta: MySQL usa max_execution_time (ms), MariaDB usa max_statement_time (s)
  c.query('SET SESSION max_execution_time = 10000', ignorar);
  c.query('SET SESSION max_statement_time = 10', ignorar);
});

const prep = v => {
  if (v === undefined) return null;
  if (v === null || Buffer.isBuffer(v) || typeof v !== 'object') return typeof v === 'string' && ISO.test(v) ? v.slice(0, 23).replace('T', ' ') : v;
  if (v instanceof Date) return v.toISOString().slice(0, 23).replace('T', ' ');
  return JSON.stringify(v);
};
// $1, $2… → ?, repetindo o valor quando o mesmo $n aparece mais de uma vez
export function converter(texto, params = []) {
  const vals = [];
  const sql = texto.replace(/\$(\d+)/g, (_, n) => { vals.push(prep(params[Number(n) - 1])); return '?'; });
  return [sql, vals];
}
const resultado = r => Array.isArray(r) ? {rows: r, rowCount: r.length} : {rows: [], rowCount: r.affectedRows, insertId: r.insertId};
const rodar = async (alvo, texto, params) => { const [sql, vals] = converter(texto, params); const [r] = await alvo.query(sql, vals); return resultado(r); };

export const q = (texto, params = []) => rodar(pool, texto, params);
export const um = async (texto, params) => (await q(texto, params)).rows[0] || null;

export async function tx(fn) {
  const c = await pool.getConnection();
  const cliente = {query: (texto, params) => rodar(c, texto, params)};
  try {
    await c.beginTransaction();
    const r = await fn(cliente);
    await c.commit();
    return r;
  } catch (e) {
    try { await c.rollback(); } catch {}
    throw e;
  } finally { c.release(); }
}

// número sempre crescente usado na sincronização (substitui a "sequence" do PostgreSQL).
// A linha do contador fica travada até o fim da transação, então os números saem na ordem em que são gravados.
export async function proximo(c, nome) {
  await c.query('UPDATE contadores SET valor = LAST_INSERT_ID(valor + 1) WHERE nome = $1', [nome]);
  return Number((await c.query('SELECT LAST_INSERT_ID() AS v')).rows[0].v);
}
