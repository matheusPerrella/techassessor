// Recria o banco de testes do zero (só para desenvolvimento). Nunca aponte para o banco de produção.
import pg from 'pg';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
if (process.env.NODE_ENV !== 'test' || !/financas_teste/.test(process.env.DATABASE_URL || '')) { console.error('Só roda com NODE_ENV=test e o banco financas_teste.'); process.exit(1); }
const s = new pg.Client({connectionString: process.env.TEST_SUPER_URL});
await s.connect();
await s.query(`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'financas_teste' AND pid <> pg_backend_pid()`);
await s.query('DROP DATABASE IF EXISTS financas_teste');
await s.query('CREATE DATABASE financas_teste OWNER cf_owner');
await s.end();
const s2 = new pg.Client({connectionString: process.env.TEST_SUPER_URL.replace(/\/postgres$/, '/financas_teste')});
await s2.connect();
await s2.query('REVOKE ALL ON DATABASE financas_teste FROM PUBLIC; GRANT CONNECT ON DATABASE financas_teste TO cf_owner, cf_app, cf_backup; ALTER SCHEMA public OWNER TO cf_owner; REVOKE ALL ON SCHEMA public FROM PUBLIC;');
await s2.end();
execFileSync(process.execPath, ['scripts/migrate.js'], {stdio: 'inherit', env: process.env});
fs.rmSync(process.env.MAIL_OUTBOX_DIR || 'var/outbox-teste', {recursive: true, force: true});
console.log('banco de testes pronto');
