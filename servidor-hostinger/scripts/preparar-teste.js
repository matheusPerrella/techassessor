// Recria o banco de testes do zero (só para desenvolvimento). Nunca aponte para o banco de produção.
import mysql from 'mysql2/promise';
import fs from 'node:fs';
if (process.env.NODE_ENV !== 'test' || !/financas_teste/.test(process.env.DATABASE_URL || '')) { console.error('Só roda com NODE_ENV=test e o banco financas_teste.'); process.exit(1); }
const u = new URL(process.env.TEST_SUPER_URL);
const s = await mysql.createConnection({host: u.hostname, port: Number(u.port || 3306), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password)});
await s.query('DROP DATABASE IF EXISTS financas_teste');
await s.query('CREATE DATABASE financas_teste CHARACTER SET utf8mb4 COLLATE utf8mb4_bin');
await s.end();
const {migrar} = await import('../src/migrar.js');
const {pool} = await import('../src/db.js');
const r = await migrar();
await pool.end();
fs.rmSync(process.env.MAIL_OUTBOX_DIR || 'var/outbox-teste', {recursive: true, force: true});
console.log('banco de testes pronto', r.protegido ? '(auditoria travada no banco)' : '(sem gatilhos)');
