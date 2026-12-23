import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import {subir, Navegador, criarUsuario, superusuario, totpAgora, tokenDoEmail, SENHA, aleatorio} from './ajuda.js';
import {cfg} from '../src/config.js';

let S, ADM, U, uNome, segAdm;
const chamadas = [], fetchOriginal = globalThis.fetch;
before(async () => {
  globalThis.fetch = async (url, opc) => {
    const u = String(url);
    if (u.startsWith('http://127.0.0.1')) return fetchOriginal(url, opc);
    chamadas.push({url: u, headers: opc && opc.headers});
    if (u.startsWith('https://brapi.dev/')) return new Response(JSON.stringify({results: [{symbol: 'PETR4', regularMarketPrice: 38.5, regularMarketChangePercent: -0.4}]}), {status: 200});
    throw new Error('inesperado ' + u);
  };
  S = await subir();
  const nome = 'adm' + aleatorio();
  await criarUsuario(S.base, nome);
  await superusuario(c => c.query(`UPDATE usuarios SET papel = 'admin' WHERE usuario = $1`, [nome]));
  ADM = await new Navegador(S.base).preparar();
  const l = await ADM.post('/api/auth/entrar', {login: nome, senha: SENHA});
  assert.equal(l.j.proximo, 'config2fa', 'admin sem 2FA é mandado configurar');
  assert.equal((await ADM.get('/api/dados?desde=0')).status, 401, 'sem 2FA não usa o sistema');
  assert.equal((await ADM.get('/api/admin/saude')).status, 404, 'sem 2FA não vê a administração');
  const ini = await ADM.post('/api/conta/2fa/iniciar', {});
  segAdm = ini.j.segredo;
  assert.equal((await ADM.post('/api/conta/2fa/ativar', {codigo: totpAgora(segAdm)})).status, 200);
  uNome = 'comum' + aleatorio();
  U = await criarUsuario(S.base, uNome);
});
after(async () => { globalThis.fetch = fetchOriginal; await S.fechar(); });

const idDe = async usuario => (await superusuario(c => c.query('SELECT id FROM usuarios WHERE usuario = $1', [usuario]))).rows[0].id;

test('usuário comum não chega na área administrativa (nem descobre que ela existe)', async () => {
  for (const u of ['/api/admin/saude', '/api/admin/usuarios', '/api/admin/logs', '/api/admin/manutencao']) assert.equal((await U.get(u)).status, 404, u);
  assert.equal((await U.post('/api/admin/manutencao', {ligada: true})).status, 404);
  assert.equal((await U.post(`/api/admin/usuarios/${await idDe(uNome)}/papel`, {papel: 'admin'})).status, 404, 'não se promove sozinho');
  const p = await U.get('/admin'); assert.equal(p.status, 404); assert.match(p.t, /Página não encontrada/);
  const anon = await new Navegador(S.base).preparar();
  assert.equal((await anon.get('/admin')).status, 404);
  const neg = await superusuario(c => c.query(`SELECT count(*)::int AS n FROM auditoria WHERE acao = 'acesso.negado' AND detalhes->>'motivo' = 'nao_admin'`));
  assert.ok(neg.rows[0].n >= 4, 'tentativas registradas');
});

test('admin vê a saúde do sistema e a lista de usuários, mas não os dados financeiros', async () => {
  await U.req('PUT', '/api/dados?c=lists/rec/x', {d: {t: 'r', desc: 'Salário do comum', v: 9999, ini: '2026-01'}});
  const s = await ADM.get('/api/admin/saude');
  assert.equal(s.status, 200); assert.equal(s.j.banco.ok, true); assert.ok('backup' in s.j && 'alertasAbertos' in s.j && 'integracoes' in s.j);
  const l = await ADM.get('/api/admin/usuarios');
  assert.ok(l.j.usuarios.length >= 2);
  assert.doesNotMatch(l.t, /Salário do comum|9999|senha_hash|totp_cifrado|argon2/);
  assert.equal((await ADM.get('/api/admin/usuarios?busca=' + encodeURIComponent("%' OR '1'='1"))).j.usuarios.length, 0, 'busca com injeção não traz ninguém');
  assert.equal((await ADM.get('/api/dados?desde=0')).j.docs.length, 0, 'o admin só vê os próprios dados');
});

test('bloquear derruba a sessão na hora e impede entrar; desbloquear volta; tudo registrado com antes e depois', async () => {
  const id = await idDe(uNome);
  assert.equal((await U.get('/api/conta')).status, 200);
  assert.equal((await ADM.post(`/api/admin/usuarios/${id}/bloquear`, {motivo: 'teste'})).status, 200);
  assert.equal((await U.get('/api/conta')).status, 401);
  const b = await new Navegador(S.base).preparar();
  const r = await b.post('/api/auth/entrar', {login: uNome, senha: SENHA});
  assert.equal(r.status, 403); assert.equal(r.j.code, 'bloqueado');
  assert.equal((await ADM.post(`/api/admin/usuarios/${id}/desbloquear`)).status, 200);
  assert.equal((await b.post('/api/auth/entrar', {login: uNome, senha: SENHA})).status, 200);
  U = b;
  const a = (await superusuario(c => c.query(`SELECT ator, detalhes FROM auditoria WHERE acao = 'admin.usuario_bloqueado' ORDER BY id DESC LIMIT 1`))).rows[0];
  assert.ok(a.ator.startsWith('adm'));
  assert.deepEqual(a.detalhes.antes, {situacao: 'ativo'}); assert.deepEqual(a.detalhes.depois, {situacao: 'bloqueado'}); assert.equal(a.detalhes.motivo, 'teste');
  // admin não bloqueia nem rebaixa a si mesmo
  const eu = (await ADM.get('/api/conta')).j.id;
  assert.equal((await ADM.post(`/api/admin/usuarios/${eu}/bloquear`)).status, 400);
  assert.equal((await ADM.post(`/api/admin/usuarios/${eu}/papel`, {papel: 'usuario'})).status, 400);
  // id inventado
  assert.equal((await ADM.post('/api/admin/usuarios/00000000-0000-0000-0000-000000000000/bloquear')).status, 404);
  assert.equal((await ADM.post("/api/admin/usuarios/1' OR '1'='1/bloquear")).status, 404);
});

test('encerrar sessões de um usuário, mudar papel e zerar 2FA', async () => {
  const id = await idDe(uNome);
  const r = await ADM.post(`/api/admin/usuarios/${id}/encerrar-sessoes`);
  assert.ok(r.j.encerradas >= 1);
  assert.equal((await U.get('/api/conta')).status, 401);
  assert.equal((await ADM.post(`/api/admin/usuarios/${id}/papel`, {papel: 'admin'})).status, 200);
  const b = await new Navegador(S.base).preparar();
  assert.equal((await b.post('/api/auth/entrar', {login: uNome, senha: SENHA})).j.proximo, 'config2fa', 'novo admin precisa de 2FA');
  assert.equal((await ADM.post(`/api/admin/usuarios/${id}/papel`, {papel: 'usuario'})).status, 200);
  const ac = await superusuario(c => c.query(`SELECT detalhes FROM auditoria WHERE acao = 'admin.papel_alterado' ORDER BY id`));
  assert.deepEqual(ac.rows.map(x => [x.detalhes.antes.papel, x.detalhes.depois.papel]), [['usuario', 'admin'], ['admin', 'usuario']]);
  U = await new Navegador(S.base).preparar(); await U.post('/api/auth/entrar', {login: uNome, senha: SENHA});
});

test('convite: conta pendente, link de uso único para criar a senha', async () => {
  const novo = 'conv' + aleatorio(), email = novo + '@teste.com';
  const r = await ADM.post('/api/admin/usuarios/convidar', {nome: 'Convidado', usuario: novo, email, papel: 'usuario'});
  assert.equal(r.status, 200);
  const b = await new Navegador(S.base).preparar();
  assert.equal((await b.post('/api/auth/entrar', {login: novo, senha: SENHA})).status, 401, 'sem senha ainda');
  const tok = tokenDoEmail(email, /redefinir/);
  assert.equal((await b.post('/api/auth/redefinir', {token: tok, senha: 'girassol na janela azul'})).status, 200);
  assert.equal((await b.post('/api/auth/entrar', {login: novo, senha: 'girassol na janela azul'})).status, 200);
  assert.equal((await ADM.post('/api/admin/usuarios/convidar', {nome: 'X', usuario: novo, email: 'outro@teste.com'})).status, 409);
});

test('modo manutenção: usuários comuns param, administrador continua', async () => {
  assert.equal((await ADM.post('/api/admin/manutencao', {ligada: true, mensagem: 'Voltamos já'})).status, 200);
  await new Promise(r => setTimeout(r, 50));
  const d = await U.get('/api/dados?desde=0');
  assert.equal(d.status, 503); assert.equal(d.j.msg, 'Voltamos já');
  assert.equal((await U.get('/app')).status, 503);
  assert.equal((await ADM.get('/api/dados?desde=0')).status, 200);
  assert.equal((await ADM.get('/app')).status, 200);
  assert.equal((await ADM.post('/api/admin/manutencao', {ligada: false})).status, 200);
  assert.equal((await U.get('/api/dados?desde=0')).status, 200);
  const a = (await superusuario(c => c.query(`SELECT detalhes FROM auditoria WHERE acao = 'admin.manutencao' ORDER BY id LIMIT 1`))).rows[0];
  assert.equal(a.detalhes.antes.ligada, false); assert.equal(a.detalhes.depois.ligada, true);
});

test('registro de ações: filtros seguros e paginação', async () => {
  for (const q of ['categoria=admin', 'acao=login', "usuario=" + encodeURIComponent("x' OR '1'='1"), 'de=2026-01-01&ate=2099-12-31', 'acao=' + encodeURIComponent("'; DROP TABLE auditoria;--"), 'pagina=-5', 'de=ontem']) {
    const r = await ADM.get('/api/admin/logs?' + q);
    assert.equal(r.status, 200, q);
  }
  const r = await ADM.get('/api/admin/logs?categoria=admin');
  assert.ok(r.j.logs.every(l => l.categoria === 'admin') && r.j.logs.length >= 3);
  const f = await ADM.get('/api/admin/falhas');
  assert.equal(f.status, 200); assert.ok(Array.isArray(f.j.porIp));
  // nenhum registro guarda senha, token ou cookie
  const tudo = await superusuario(c => c.query(`SELECT detalhes::text AS t FROM auditoria`));
  assert.ok(tudo.rows.every(x => !x.t.includes(SENHA) && !/__Host-|argon2/.test(x.t)));
});

test('registro de auditoria: o app não consegue alterar nem apagar; alteração por fora é detectada', async () => {
  const app = new pg.Client({connectionString: process.env.DATABASE_URL}); await app.connect();
  await assert.rejects(app.query(`UPDATE auditoria SET acao = 'x'`), /permission denied/);
  await assert.rejects(app.query(`DELETE FROM auditoria`), /permission denied/);
  await assert.rejects(app.query(`TRUNCATE auditoria`), /permission denied/);
  await assert.rejects(app.query(`CREATE TABLE invasor (x int)`), /permission denied/);
  await app.end();
  // nem o dono consegue sem desligar a proteção
  const dono = new pg.Client({connectionString: process.env.MIGRATE_DATABASE_URL}); await dono.connect();
  await assert.rejects(dono.query(`DELETE FROM auditoria WHERE id = 1`), /não pode ser alterado/);
  await dono.end();
  assert.equal((await ADM.get('/api/admin/logs/conferir')).j.ok, true);
  await superusuario(async c => { await c.query('ALTER TABLE auditoria DISABLE TRIGGER USER'); await c.query(`UPDATE auditoria SET detalhes = '{"forjado":true}' WHERE id = (SELECT min(id) + 2 FROM auditoria)`); await c.query('ALTER TABLE auditoria ENABLE TRIGGER USER'); });
  const v = await ADM.get('/api/admin/logs/conferir');
  assert.equal(v.j.ok, false); assert.match(v.j.motivo, /alterado/);
});

test('alertas: listar e resolver', async () => {
  await superusuario(c => c.query(`INSERT INTO alertas (tipo, nivel, mensagem) VALUES ('teste', 'aviso', 'alerta de teste')`));
  const l = await ADM.get('/api/admin/alertas');
  const a = l.j.alertas.find(x => x.tipo === 'teste');
  assert.equal((await ADM.post(`/api/admin/alertas/${a.id}/resolver`)).status, 200);
  assert.equal((await ADM.post(`/api/admin/alertas/${a.id}/resolver`)).status, 404);
});

test('backup: o usuário de backup só lê e registra o backup; o app não grava na tabela de backups', async () => {
  const u = new URL(process.env.DATABASE_URL); u.username = 'cf_backup'; u.password = process.env.TEST_BACKUP_PASSWORD || '';
  const bk = new pg.Client({connectionString: u.toString()}); await bk.connect();
  await bk.query(`INSERT INTO backups (ok, bytes, arquivo) VALUES (true, 1234, 'teste.age')`);
  assert.ok((await bk.query('SELECT count(*) FROM usuarios')).rows[0]);
  await assert.rejects(bk.query(`UPDATE usuarios SET papel = 'admin'`), /permission denied/);
  await bk.end();
  const app = new pg.Client({connectionString: process.env.DATABASE_URL}); await app.connect();
  await assert.rejects(app.query(`INSERT INTO backups (ok) VALUES (true)`), /permission denied/);
  await app.end();
  const s = await ADM.get('/api/admin/saude');
  assert.equal(s.j.backup.ok, true); assert.equal(Number(s.j.backup.bytes), 1234);
});

test('B3 com token: a chave vai no cabeçalho para a brapi e nunca aparece para o navegador', async () => {
  cfg.brapiToken = 'TOKEN-SECRETO-DE-TESTE';
  const r = await U.get('/api/cotacoes/b3?simbolos=PETR4,%5EBVSP');
  assert.equal(r.status, 200); assert.equal(r.j.structuredContent.results[0].regularMarketPrice, 38.5);
  assert.doesNotMatch(r.t, /TOKEN-SECRETO/);
  const c = chamadas.find(x => x.url.startsWith('https://brapi.dev/'));
  assert.doesNotMatch(c.url, /TOKEN-SECRETO/); assert.equal(c.headers.authorization, 'Bearer TOKEN-SECRETO-DE-TESTE');
  const s = await ADM.get('/api/admin/saude');
  assert.doesNotMatch(s.t, /TOKEN-SECRETO/);
  cfg.brapiToken = '';
});
