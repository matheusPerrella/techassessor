// Aplica as migrações com o usuário dono do banco (MIGRATE_DATABASE_URL). O app roda com outro usuário, sem esse poder.
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const url = process.env.MIGRATE_DATABASE_URL;
if (!url) { console.error('Defina MIGRATE_DATABASE_URL (usuário dono do banco).'); process.exit(1); }
const dir = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'migrations');
const c = new pg.Client({connectionString: url});
await c.connect();
try {
  await c.query('CREATE TABLE IF NOT EXISTS migracoes (versao text PRIMARY KEY, em timestamptz NOT NULL DEFAULT now())');
  const feitas = new Set((await c.query('SELECT versao FROM migracoes')).rows.map(r => r.versao));
  for (const f of fs.readdirSync(dir).filter(f => /^\d+_.+\.sql$/.test(f)).sort()) {
    if (feitas.has(f)) continue;
    await c.query('BEGIN');
    try {
      await c.query(fs.readFileSync(path.join(dir, f), 'utf8'));
      await c.query('INSERT INTO migracoes (versao) VALUES ($1)', [f]);
      await c.query('COMMIT');
      console.log('migração aplicada:', f);
    } catch (e) { await c.query('ROLLBACK'); throw e; }
  }
  console.log('banco em dia');
} finally { await c.end(); }
