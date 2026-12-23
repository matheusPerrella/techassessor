import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {subir, Navegador, tokenDoEmail, emailsPara, criarUsuario, superusuario, totpAgora, totpProximo, SENHA, aleatorio} from './ajuda.js';

let S;
before(async () => { S = await subir(); });
after(async () => { await S.fechar(); });

test('headers de segurança em páginas e na API, sem expor tecnologia', async () => {
  const b = new Navegador(S.base);
  for (const u of ['/login', '/api/auth/estado', '/rota-que-nao-existe']) {
    const r = await b.get(u);
    assert.match(r.h.get('content-security-policy'), /default-src 'self'; script-src 'self';.*frame-ancestors 'none'/);
    assert.equal(r.h.get('x-content-type-options'), 'nosniff');
    assert.equal(r.h.get('x-frame-options'), 'DENY');
    assert.equal(r.h.get('referrer-policy'), 'no-referrer');
    assert.ok(r.h.get('permissions-policy'));
    assert.equal(r.h.get('x-powered-by'), null);
  }
  const r404 = await b.get('/rota-que-nao-existe');
  assert.equal(r404.status, 404);
  assert.doesNotMatch(r404.t, /Error|stack|at .*\.js/);
});

test('cookie de sessão é HttpOnly, Secure, SameSite=Strict e com prefixo __Host-', async () => {
  const b = await new Navegador(S.base).preparar();
  const u = 'ck' + aleatorio(), email = u + '@teste.com';
  await b.post('/api/auth/cadastro', {nome: 'Cookie', usuario: u, email, senha: SENHA});
  await b.post('/api/auth/confirmar', {token: tokenDoEmail(email, /confirmar/)});
  const res = await fetch(S.base + '/api/auth/entrar', {method: 'POST', headers: {'content-type': 'application/json', origin: b.origem, cookie: '__Host-csrf=' + b.cookies.get('__Host-csrf'), 'x-csrf-token': b.cookies.get('__Host-csrf'), 'x-forwarded-for': '10.200.1.1'}, body: JSON.stringify({login: u, senha: SENHA})});
  const c = res.headers.getSetCookie().find(x => x.startsWith('__Host-sessao='));
  assert.ok(c, 'cookie de sessão');
  assert.match(c, /HttpOnly/); assert.match(c, /Secure/); assert.match(c, /SameSite=Strict/); assert.match(c, /Path=\//);
  assert.doesNotMatch(c, /Domain=/);
});

test('CSRF: sem cabeçalho, com token errado ou de outra origem, o pedido é recusado', async () => {
  const b = await new Navegador(S.base).preparar();
  assert.equal((await b.post('/api/auth/entrar', {login: 'x', senha: 'y'}, {semCsrf: true})).status, 403);
  assert.equal((await b.post('/api/auth/entrar', {login: 'x', senha: 'y'}, {headers: {'x-csrf-token': 'A'.repeat(43)}})).status, 403);
  b.origem = 'https://site-malicioso.com';
  const r = await b.post('/api/auth/entrar', {login: 'x', senha: 'y'});
  assert.equal(r.status, 403); assert.equal(r.j.code, 'csrf');
});

test('cadastro: senha fraca recusada, conta só entra depois de confirmar o e-mail, link de uso único', async () => {
  const b = await new Navegador(S.base).preparar();
  const u = 'cad' + aleatorio(), email = u + '@teste.com';
  for (const s of ['curta', '123456789012', 'aaaaaaaaaaaaaaa', u + 'abcdefghi']) {
    const r = await b.post('/api/auth/cadastro', {nome: 'X', usuario: u, email, senha: s});
    assert.equal(r.status, 400, 'senha fraca: ' + s);
  }
  assert.equal((await b.post('/api/auth/cadastro', {nome: 'X', usuario: u, email, senha: SENHA})).status, 200);
  const l = await b.post('/api/auth/entrar', {login: u, senha: SENHA});
  assert.equal(l.status, 403); assert.equal(l.j.code, 'pendente');
  const tok = tokenDoEmail(email, /confirmar/);
  assert.equal((await b.post('/api/auth/confirmar', {token: tok})).status, 200);
  assert.equal((await b.post('/api/auth/confirmar', {token: tok})).status, 400, 'token reutilizado');
  assert.equal((await b.post('/api/auth/entrar', {login: email, senha: SENHA})).status, 200, 'entra pelo e-mail também');
  // e-mail repetido não revela que já existe conta
  const b2 = await new Navegador(S.base).preparar();
  const r2 = await b2.post('/api/auth/cadastro', {nome: 'Outro', usuario: 'o' + aleatorio(), email, senha: SENHA});
  assert.equal(r2.status, 200);
  assert.ok(emailsPara(email).some(m => /Tentativa de cadastro/.test(m.assunto)));
});

test('senhas guardadas só como Argon2id, nunca em texto', async () => {
  const b = await criarUsuario(S.base, 'hash' + aleatorio());
  const me = (await b.get('/api/conta')).j;
  const row = await superusuario(c => c.query('SELECT senha_hash FROM usuarios WHERE id = $1', [me.id]));
  assert.match(row.rows[0].senha_hash, /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
  assert.ok(!row.rows[0].senha_hash.includes(SENHA));
  assert.equal(me.senha_hash, undefined);
});

test('força bruta: 5 senhas erradas travam a conta, inclusive para a senha certa; conta inexistente responde igual', async () => {
  const u = 'fb' + aleatorio();
  await criarUsuario(S.base, u);
  const b = await new Navegador(S.base).preparar();
  for (let i = 0; i < 5; i++) { const r = await b.post('/api/auth/entrar', {login: u, senha: 'errada ' + i + ' xxxxxxxx'}); assert.equal(r.status, 401); assert.equal(r.j.msg, 'Usuário ou senha incorretos.'); }
  const r = await b.post('/api/auth/entrar', {login: u, senha: SENHA});
  assert.equal(r.status, 429); assert.match(r.j.msg, /Muitas tentativas/);
  const fake = 'naoexiste' + aleatorio();
  const b2 = await new Navegador(S.base).preparar();
  for (let i = 0; i < 5; i++) { const x = await b2.post('/api/auth/entrar', {login: fake, senha: 'qualquer coisa ' + i}); assert.equal(x.status, 401); assert.equal(x.j.msg, 'Usuário ou senha incorretos.'); }
  assert.equal((await b2.post('/api/auth/entrar', {login: fake, senha: 'qualquer'})).status, 429);
  const log = await superusuario(c => c.query(`SELECT count(*)::int AS n FROM auditoria WHERE acao = 'login.falha'`));
  assert.ok(log.rows[0].n >= 10);
  const al = await superusuario(c => c.query(`SELECT count(*)::int AS n FROM alertas WHERE tipo = 'forca_bruta'`));
  assert.ok(al.rows[0].n >= 1, 'alerta de força bruta');
});

test('limite de requisições no login por IP', async () => {
  const b = await new Navegador(S.base).preparar();
  let ultimo;
  for (let i = 0; i < 11; i++) ultimo = await b.post('/api/auth/entrar', {login: 'x' + i + aleatorio(), senha: 'y'});
  assert.equal(ultimo.status, 429); assert.ok(ultimo.h.get('retry-after'));
});

test('injeção de SQL no login não tem efeito', async () => {
  const b = await new Navegador(S.base).preparar();
  for (const l of [`' OR '1'='1`, `admin'--`, `x'; DROP TABLE usuarios; --`, `" OR 1=1 --`]) {
    const r = await b.post('/api/auth/entrar', {login: l, senha: `' OR '1'='1`});
    assert.equal(r.status, 401);
  }
  const n = await superusuario(c => c.query('SELECT count(*)::int AS n FROM usuarios'));
  assert.ok(n.rows[0].n > 0, 'tabela continua lá');
});

test('entradas inválidas e corpo grande demais', async () => {
  const b = await new Navegador(S.base).preparar();
  assert.equal((await b.req('POST', '/api/auth/entrar', '{isto não é json')).status, 400);
  assert.equal((await b.post('/api/auth/entrar', {login: ['a'], senha: {x: 1}})).status, 400);
  const g = await b.post('/api/auth/entrar', {login: 'x', senha: 'y'.repeat(40000)});
  assert.equal(g.status, 413);
  assert.doesNotMatch(g.t, /stack|node_modules/);
});

test('logout encerra a sessão no servidor: o cookie antigo não vale mais', async () => {
  const b = await criarUsuario(S.base, 'out' + aleatorio());
  const velho = b.cookies.get('__Host-sessao');
  assert.equal((await b.get('/api/conta')).status, 200);
  assert.equal((await b.post('/api/auth/sair')).status, 200);
  b.cookies.set('__Host-sessao', velho);
  assert.equal((await b.get('/api/conta')).status, 401);
  assert.equal((await b.get('/app')).status, 302);
});

test('sessão expira por inatividade e pelo limite máximo', async () => {
  const b = await criarUsuario(S.base, 'exp' + aleatorio());
  const me = (await b.get('/api/conta')).j;
  await superusuario(c => c.query(`UPDATE sessoes SET visto_em = now() - interval '31 minutes' WHERE usuario_id = $1`, [me.id]));
  const r = await b.get('/api/conta');
  assert.equal(r.status, 401); assert.match(r.j.msg, /expirou/);
  const b2 = await new Navegador(S.base).preparar();
  await b2.post('/api/auth/entrar', {login: me.usuario, senha: SENHA});
  await superusuario(c => c.query(`UPDATE sessoes SET expira_em = now() - interval '1 second' WHERE usuario_id = $1 AND encerrada_em IS NULL`, [me.id]));
  assert.equal((await b2.get('/api/conta')).status, 401);
  // pedidos em segundo plano não renovam a sessão
  const b3 = await new Navegador(S.base).preparar();
  await b3.post('/api/auth/entrar', {login: me.usuario, senha: SENHA});
  await superusuario(c => c.query(`UPDATE sessoes SET visto_em = now() - interval '29 minutes' WHERE usuario_id = $1 AND encerrada_em IS NULL`, [me.id]));
  await b3.get('/api/dados?desde=0', {headers: {'x-segundo-plano': '1'}});
  const v = await superusuario(c => c.query(`SELECT visto_em < now() - interval '28 minutes' AS velho FROM sessoes WHERE usuario_id = $1 AND encerrada_em IS NULL`, [me.id]));
  assert.equal(v.rows[0].velho, true);
});

test('encerrar sessões em outros aparelhos; não dá para encerrar sessão de outra pessoa trocando o id', async () => {
  const u = 'mult' + aleatorio();
  const a = await criarUsuario(S.base, u);
  const a2 = await new Navegador(S.base).preparar(); await a2.post('/api/auth/entrar', {login: u, senha: SENHA});
  const lista = (await a.get('/api/conta/sessoes')).j.sessoes;
  assert.equal(lista.length, 2);
  const outro = await criarUsuario(S.base, 'intruso' + aleatorio());
  const alheia = lista.find(s => !s.atual).id;
  assert.equal((await outro.post(`/api/conta/sessoes/${alheia}/encerrar`)).status, 404);
  assert.equal((await a2.get('/api/conta')).status, 200, 'sessão alheia continua viva');
  const r = await a.post('/api/conta/sessoes/encerrar-outras');
  assert.equal(r.j.encerradas, 1);
  assert.equal((await a2.get('/api/conta')).status, 401);
  assert.equal((await a.get('/api/conta')).status, 200);
});

test('recuperação de senha: resposta igual para quem não existe, token de uso único, expira, derruba sessões', async () => {
  const u = 'rec' + aleatorio(), email = u + '@teste.com';
  const logado = await criarUsuario(S.base, u);
  const b = await new Navegador(S.base).preparar();
  const r1 = await b.post('/api/auth/esqueci', {email}), r2 = await b.post('/api/auth/esqueci', {email: 'ninguem' + aleatorio() + '@teste.com'});
  assert.equal(r1.status, 200); assert.equal(r1.j.msg, r2.j.msg);
  const tok = tokenDoEmail(email, /redefinir/);
  assert.ok(tok);
  assert.equal((await b.post('/api/auth/redefinir', {token: tok, senha: 'curta'})).status, 400);
  const nova = 'outra frase comprida para teste';
  assert.equal((await b.post('/api/auth/redefinir', {token: tok, senha: nova})).status, 200);
  assert.equal((await b.post('/api/auth/redefinir', {token: tok, senha: nova + '2'})).status, 400, 'token já usado');
  assert.equal((await logado.get('/api/conta')).status, 401, 'sessões antigas encerradas');
  assert.equal((await b.post('/api/auth/entrar', {login: u, senha: nova})).status, 200);
  assert.ok(emailsPara(email).some(m => /Sua senha foi trocada/.test(m.assunto)));
  // token vencido
  await b.post('/api/auth/esqueci', {email});
  const t2 = tokenDoEmail(email, /redefinir/);
  await superusuario(c => c.query(`UPDATE tokens SET expira_em = now() - interval '1 minute' WHERE usado_em IS NULL`));
  assert.equal((await b.post('/api/auth/redefinir', {token: t2, senha: 'mais uma frase comprida'})).status, 400);
  // token inventado
  assert.equal((await b.post('/api/auth/redefinir', {token: 'A'.repeat(43), senha: 'mais uma frase comprida'})).status, 400);
});

test('limite no "esqueci a senha"', async () => {
  const b = await new Navegador(S.base).preparar();
  let r; for (let i = 0; i < 6; i++) r = await b.post('/api/auth/esqueci', {email: `x${i}@teste.com`});
  assert.equal(r.status, 429);
});

test('2FA: ativar, exigir código, recusar código repetido, travar após 5 erros, código de recuperação uma vez só', async () => {
  const u = 'tf' + aleatorio(), b = await criarUsuario(S.base, u);
  assert.equal((await b.post('/api/conta/2fa/iniciar', {senha: 'errada'})).status, 401);
  const ini = await b.post('/api/conta/2fa/iniciar', {senha: SENHA});
  assert.equal(ini.status, 200); assert.match(ini.j.qr, /^data:image\/svg\+xml;base64,/);
  const seg = ini.j.segredo;
  assert.equal((await b.post('/api/conta/2fa/ativar', {codigo: '000000'})).status, 400);
  const at = await b.post('/api/conta/2fa/ativar', {codigo: totpAgora(seg)});
  assert.equal(at.status, 200); assert.equal(at.j.codigos.length, 10);
  const row = await superusuario(c => c.query('SELECT totp_cifrado FROM usuarios WHERE usuario = $1', [u]));
  assert.ok(!row.rows[0].totp_cifrado.toString('latin1').includes(seg.replace(/\s/g, '')), 'segredo cifrado no banco');
  // novo login pede o código
  const n = await new Navegador(S.base).preparar();
  assert.equal((await n.post('/api/auth/entrar', {login: u, senha: SENHA})).j.proximo, '2fa');
  assert.equal((await n.get('/api/conta')).status, 401, 'sem o código, nada de dados');
  assert.equal((await n.get('/api/dados?desde=0')).status, 401);
  const cod = totpProximo(seg);
  assert.equal((await n.post('/api/auth/2fa', {codigo: cod})).status, 200);
  assert.equal((await n.get('/api/conta')).status, 200);
  // o mesmo código não serve de novo
  const n2 = await new Navegador(S.base).preparar();
  await n2.post('/api/auth/entrar', {login: u, senha: SENHA});
  assert.equal((await n2.post('/api/auth/2fa', {codigo: cod})).status, 401);
  // 5 erros derrubam a etapa
  for (let i = 0; i < 3; i++) await n2.post('/api/auth/2fa', {codigo: '111111'});
  const fim = await n2.post('/api/auth/2fa', {codigo: '222222'});
  assert.equal(fim.status, 401); assert.match(fim.j.msg, /Muitos códigos errados/);
  // código de recuperação
  const n3 = await new Navegador(S.base).preparar();
  await n3.post('/api/auth/entrar', {login: u, senha: SENHA});
  const rc = await n3.post('/api/auth/2fa', {codigo: at.j.codigos[0]});
  assert.equal(rc.status, 200); assert.equal(rc.j.codigosRestantes, 9);
  const n4 = await new Navegador(S.base).preparar();
  await n4.post('/api/auth/entrar', {login: u, senha: SENHA});
  assert.equal((await n4.post('/api/auth/2fa', {codigo: at.j.codigos[0]})).status, 401, 'código de recuperação já usado');
});

test('troca de senha pede a senha atual, derruba as outras sessões e troca o cookie desta', async () => {
  const u = 'tr' + aleatorio(), a = await criarUsuario(S.base, u);
  const outro = await new Navegador(S.base).preparar(); await outro.post('/api/auth/entrar', {login: u, senha: SENHA});
  assert.equal((await a.post('/api/conta/senha', {atual: 'errada', nova: 'nova frase comprida demais'})).status, 401);
  const antes = a.cookies.get('__Host-sessao');
  const r = await a.post('/api/conta/senha', {atual: SENHA, nova: 'nova frase comprida demais'});
  assert.equal(r.status, 200); assert.equal(r.j.outrasEncerradas, 1);
  assert.notEqual(a.cookies.get('__Host-sessao'), antes);
  assert.equal((await outro.get('/api/conta')).status, 401);
  assert.equal((await a.get('/api/conta')).status, 200);
});
