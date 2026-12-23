// Instalação pelo navegador: cria o primeiro administrador uma única vez. Roda antes dos outros (banco vazio).
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {subir, Navegador, superusuario, totpAgora, SENHA} from './ajuda.js';
import {cfg} from '../src/config.js';

let S;
before(async () => { S = await subir(); });
after(async () => { await S.fechar(); });

test('sem código de instalação configurado, a página não existe', async () => {
  const guardado = cfg.codigoInstalacao;
  cfg.codigoInstalacao = '';
  const b = await new Navegador(S.base).preparar();
  assert.equal((await b.get('/instalar')).status, 404);
  assert.equal((await b.post('/api/instalar', {codigo: guardado})).status, 404);
  cfg.codigoInstalacao = 'curto-demais';
  assert.equal((await b.get('/instalar')).status, 404, 'código curto é ignorado');
  cfg.codigoInstalacao = guardado;
});

test('cria o primeiro administrador com o código certo, obriga o 2FA e depois some', async () => {
  const b = await new Navegador(S.base).preparar();
  const p = await b.get('/instalar');
  assert.equal(p.status, 200); assert.match(p.t, /Criar o administrador/);
  const dados = {nome: 'Dono da Casa', usuario: 'dono', email: 'dono@teste.com', senha: SENHA};
  const errado = await b.post('/api/instalar', {...dados, codigo: 'codigo-errado-mas-bem-comprido-000'});
  assert.equal(errado.status, 403);
  assert.equal((await b.post('/api/instalar', {...dados, codigo: cfg.codigoInstalacao, senha: 'curta'})).status, 400);
  const sem = await new Navegador(S.base).preparar();
  assert.equal((await sem.post('/api/instalar', {...dados, codigo: cfg.codigoInstalacao}, {semCsrf: true})).status, 403, 'CSRF vale aqui também');
  const ok = await b.post('/api/instalar', {...dados, codigo: cfg.codigoInstalacao});
  assert.equal(ok.status, 200); assert.equal(ok.j.proximo, 'config2fa');
  // sem 2FA ainda não usa o sistema nem a administração
  assert.equal((await b.get('/api/dados?desde=0')).status, 401);
  assert.equal((await b.get('/api/admin/saude')).status, 404);
  const ini = await b.post('/api/conta/2fa/iniciar', {});
  assert.equal(ini.status, 200);
  const at = await b.post('/api/conta/2fa/ativar', {codigo: totpAgora(ini.j.segredo)});
  assert.equal(at.status, 200); assert.equal(at.j.codigos.length, 10);
  assert.equal((await b.get('/api/admin/saude')).status, 200, 'agora é administrador completo');
  // a instalação fechou para sempre, mesmo com o código certo
  const outro = await new Navegador(S.base).preparar();
  assert.equal((await outro.get('/instalar')).status, 404);
  assert.equal((await outro.post('/api/instalar', {...dados, usuario: 'intruso', email: 'x@teste.com', codigo: cfg.codigoInstalacao})).status, 404);
  const u = await superusuario(c => c.query(`SELECT papel, situacao, totp_ativo FROM usuarios WHERE usuario = 'dono'`));
  assert.deepEqual(u.rows[0], {papel: 'admin', situacao: 'ativo', totp_ativo: true});
  const n = await superusuario(c => c.query(`SELECT count(*) AS n FROM usuarios WHERE papel = 'admin'`));
  assert.equal(n.rows[0].n, 1);
  const log = await superusuario(c => c.query(`SELECT ator, detalhes FROM auditoria WHERE acao = 'admin.criado_na_instalacao'`));
  assert.equal(log.rows.length, 1); assert.equal(log.rows[0].ator, 'dono');
  assert.ok(!JSON.stringify(log.rows).includes(cfg.codigoInstalacao), 'o código não vai para o registro');
});
