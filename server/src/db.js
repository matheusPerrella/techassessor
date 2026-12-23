import pg from 'pg';
import {cfg} from './config.js';

// datas como texto ISO para não haver diferença de fuso entre gravar e conferir os logs
pg.types.setTypeParser(1184, v => new Date(v.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')).toISOString());

export const pool = new pg.Pool({
  connectionString: cfg.bancoUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  statement_timeout: 10000,
  application_name: 'controle-financeiro',
  options: '-c timezone=UTC',
});
pool.on('error', e => console.error(JSON.stringify({nivel: 'erro', msg: 'conexão com o banco', erro: e.message})));

// todas as consultas usam parâmetros ($1, $2…): nada vindo do usuário entra no texto do SQL
export const q = (texto, params = []) => pool.query(texto, params);
export const um = async (texto, params) => (await pool.query(texto, params)).rows[0] || null;

export async function tx(fn) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    try { await c.query('ROLLBACK'); } catch {}
    throw e;
  } finally { c.release(); }
}
