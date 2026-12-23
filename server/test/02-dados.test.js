import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {subir, Navegador, criarUsuario, superusuario, aleatorio} from './ajuda.js';
import {cifrar, decifrar} from '../src/util.js';

let S, A, B, idA;
const L = (desc, v = 10, d = '2026-12-05') => ({t: 'd', desc, v, d, cat: 'Mercado', pg: 'conta', n: 1, c: 1});
// as APIs de cotação de verdade não são chamadas nos testes: fetch é trocado por uma resposta fixa
const chamadas = [];
const fetchOriginal = globalThis.fetch;
before(async () => {
  globalThis.fetch = async (url, opc) => {
    const u = String(url);
    if (u.startsWith('http://127.0.0.1')) return fetchOriginal(url, opc);
    chamadas.push({url: u, headers: opc && opc.headers});
    if (u.startsWith('https://api.coingecko.com/')) return new Response(JSON.stringify([{id: 'bitcoin', symbol: 'btc', name: 'Bitcoin', current_price: 500000, price_change_percentage_24h: 1.5, extra: '<script>'}]), {status: 200});
    if (u.startsWith('https://brapi.dev/')) return new Response(JSON.stringify({results: [{symbol: 'PETR4', regularMarketPrice: 38.5, regularMarketChangePercent: -0.4, regularMarketTime: '2026-12-17T18:00:00Z'}]}), {status: 200});
    throw new Error('chamada externa inesperada: ' + u);
  };
  process.env.BRAPI_TOKEN = '';
  S = await subir();
  A = await criarUsuario(S.base, 'dadosa' + aleatorio());
  B = await criarUsuario(S.base, 'dadosb' + aleatorio());
  idA = (await A.get('/api/conta')).j.id;
});
after(async () => { globalThis.fetch = fetchOriginal; await S.fechar(); });

test('gravar, mesclar, apagar e sincronizar os próprios dados', async () => {
  let r = await A.req('PUT', '/api/dados?c=lists/lanc/2026-12', {d: {m: '2026-12', items: {a1: L('Feira'), a2: L('Padaria', 25.5)}}});
  assert.equal(r.status, 200);
  const seq0 = r.j.seq;
  r = await A.req('PATCH', '/api/dados?c=lists/lanc/2026-12', {d: {items: {a2: null, a3: L('Açougue', 80)}}});
  assert.equal(r.status, 200); assert.deepEqual(Object.keys(r.j.d.items).sort(), ['a1', 'a3']);
  r = await A.get('/api/dados?desde=0');
  assert.equal(r.j.docs.find(x => x.c === 'lists/lanc/2026-12').d.items.a3.desc, 'Açougue');
  r = await A.get('/api/dados?desde=' + seq0);
  assert.equal(r.j.docs.length, 1);
  assert.equal((await A.req('PATCH', '/api/dados?c=lists/rec/naoexiste', {d: {v: 1}})).status, 404);
  assert.equal((await A.req('DELETE', '/api/dados?c=lists/lanc/2026-12')).status, 200);
  r = await A.get('/api/dados?desde=' + seq0);
  assert.equal(r.j.docs.find(x => x.c === 'lists/lanc/2026-12').d, null, 'exclusão chega na sincronização');
  const log = await superusuario(c => c.query(`SELECT count(*)::int AS n FROM auditoria WHERE acao = 'dados.exclusao' AND ator_id = $1`, [idA]));
  assert.equal(log.rows[0].n, 2, 'exclusões registradas (item e documento)');
});

test('um usuário não vê nem altera os dados de outro, nem trocando IDs ou caminhos', async () => {
  await A.req('PUT', '/api/dados?c=cfg', {d: {ini: '2026-12', cards: {nubank: {nome: 'Nubank', fecha: 18, vence: 25}}}});
  const rb = await B.get('/api/dados?desde=0');
  assert.equal(rb.j.docs.length, 0, 'B não vê nada de A');
  for (const c of [`data/users/${idA}/cfg`, `../${idA}/cfg`, 'cfg/../../x', 'auth', `lists/lanc/../../${idA}`, 'lists/lanc/2026-12?x', `${idA}/cfg`, 'lists/outra/x']) {
    const r = await B.req('PUT', '/api/dados?c=' + encodeURIComponent(c), {d: {x: 1}});
    assert.equal(r.status, 400, 'caminho recusado: ' + c);
  }
  // mesmo com o id de A no corpo ou no cabeçalho, B só mexe no que é dele
  await B.req('PUT', '/api/dados?c=cfg', {d: {ini: '2026-01', usuario_id: idA}}, {headers: {'x-user-id': idA}});
  const ra = await A.get('/api/dados?desde=0');
  assert.equal(ra.j.docs.find(x => x.c === 'cfg').d.ini, '2026-12', 'dados de A intactos');
  // sem login, nada
  const anon = await new Navegador(S.base).preparar();
  assert.equal((await anon.get('/api/dados?desde=0')).status, 401);
  assert.equal((await anon.req('PUT', '/api/dados?c=cfg', {d: {}})).status, 401);
  assert.equal((await anon.get('/api/dados/exportar')).status, 401);
});

test('dados ficam cifrados no banco e amarrados ao dono', async () => {
  await A.req('PUT', '/api/dados?c=lists/rec/salario', {d: {t: 'r', desc: 'Salário secreto', v: 4292, cat: 'Salário', pg: 'conta', dia: 5, ini: '2026-01', fim: null, skip: []}});
  const row = (await superusuario(c => c.query(`SELECT dados, chave FROM docs WHERE usuario_id = $1 AND caminho = 'lists/rec/salario'`, [idA]))).rows[0];
  assert.ok(!row.dados.toString('latin1').includes('Salário') && !row.dados.toString('latin1').includes('4292'));
  // copiar o texto cifrado para outro dono ou outro caminho não abre
  const x = cifrar({a: 1}, 'doc:dono1:cfg');
  assert.deepEqual(decifrar(x.dados, x.chave, 'doc:dono1:cfg'), {a: 1});
  assert.throws(() => decifrar(x.dados, x.chave, 'doc:dono2:cfg'));
  assert.throws(() => decifrar(x.dados, x.chave, 'doc:dono1:pagas'));
});

test('validação no servidor: valores, datas, textos, ids, imagens e campos perigosos', async () => {
  const ruins = [
    ['lists/lanc/2026-12', {items: {x: L('a', -5)}}, 'valor negativo'],
    ['lists/lanc/2026-12', {items: {x: L('a', 1e12)}}, 'valor gigante'],
    ['lists/lanc/2026-12', {items: {x: L('a', 10, '2026-02-30')}}, 'data inexistente'],
    ['lists/lanc/2026-12', {items: {x: {...L('a'), t: 'z'}}}, 'tipo inválido'],
    ['lists/lanc/2026-12', {items: {x: L('')}}, 'descrição vazia'],
    ['lists/lanc/2026-12', {items: {x: L('a'.repeat(300))}}, 'descrição longa'],
    ['lists/lanc/2026-12', {items: {'id com espaço': L('a')}}, 'id inválido'],
    ['lists/lanc/2026-13', {items: {}}, 'mês inexistente'],
    ['lists/lanc/2026-12', {m: '2026-11', items: {}}, 'mês trocado'],
    ['lists/rec/r1', {t: 'r', desc: 'x', v: 1, ini: 'ontem'}, 'mês inicial inválido'],
    ['lists/rec/r1', {t: 'r', desc: 'x', v: 1, ini: '2026-01', dia: 40}, 'dia 40'],
    ['cfg', {cards: {nu: {nome: 'Nu', fecha: 0, vence: 25}}}, 'dia de fechamento 0'],
    ['cfg', {cards: {nu: {nome: 'Nu', fecha: 1, vence: 2, cor: 'red;background:url(x)'}}}, 'cor injetada'],
    ['cfg', {cards: {nu: {nome: 'Nu', fecha: 1, vence: 2, logo: 'data:image/png;base64,AAAA" onerror="alert(1)'}}}, 'logo com XSS'],
    ['cfg', {cards: {nu: {nome: 'Nu', fecha: 1, vence: 2, logo: 'data:image/svg+xml;base64,PHN2Zy8+'}}}, 'logo SVG'],
    ['cfg', {cards: {nu: {nome: 'Nu', fecha: 1, vence: 2, logo: 'data:image/png;base64,' + Buffer.from('não é png').toString('base64')}}}, 'png falso'],
    ['cot', {X: {p: 1, url: 'javascript:alert(1)'}}, 'link javascript:'],
    ['lists/ops/o1', {at: 'PETR4', nota: 'javascript:alert(1)'}, 'texto javascript:'],
    ['lists/ops/o1', {at: 'PETR4', x: 'a\u0000b'}, 'caractere de controle'],
    ['lists/metas/m1', {nome: 'x', alvo: 'muito'}, 'alvo texto'],
  ];
  for (const [c, d, nome] of ruins) {
    const r = await A.req('PUT', '/api/dados?c=' + c, {d});
    assert.equal(r.status, 422, nome + ': ' + r.t);
    assert.match(r.j.msg, /Dado recusado/);
  }
  // poluição de protótipo pelo JSON
  const p = await A.req('PUT', '/api/dados?c=lists/ops/o2', '{"d":{"at":"X","__proto__":{"admin":true}}}');
  assert.equal(p.status, 422);
  const p2 = await A.req('PATCH', '/api/dados?c=cfg', '{"d":{"constructor":{"prototype":{"x":1}}}}');
  assert.equal(p2.status, 422);
  // documento grande demais
  const g = await A.req('PUT', '/api/dados?c=lists/ops/o3', {d: {at: 'X', lista: Array.from({length: 1500}, () => 'x'.repeat(500))}});
  assert.ok([413, 422].includes(g.status));
});

test('texto com HTML é guardado como texto (a tela escapa) e a resposta é sempre JSON', async () => {
  const xss = `<img src=x onerror=alert(1)>"><script>alert(2)</script>`;
  const r = await A.req('PUT', '/api/dados?c=lists/lanc/2026-11', {d: {m: '2026-11', items: {x: L(xss)}}});
  assert.equal(r.status, 200);
  const g = await A.get('/api/dados?desde=0');
  assert.match(g.h.get('content-type'), /application\/json/);
  assert.equal(g.j.docs.find(x => x.c === 'lists/lanc/2026-11').d.items.x.desc, xss);
});

test('exportar e importar a cópia da própria conta (com registro)', async () => {
  const e = await A.get('/api/dados/exportar');
  assert.equal(e.status, 200); assert.equal(e.j.app, 'controle-financeiro');
  assert.match(e.h.get('content-disposition'), /attachment/);
  const n = Object.keys(e.j.dados).length;
  const bad = await B.post('/api/dados/importar', {app: 'controle-financeiro', versao: 1, dados: {cfg: {cards: {x: {nome: 'X', fecha: 99, vence: 1}}}}});
  assert.equal(bad.status, 422, 'cópia inválida recusada sem apagar nada');
  const ok = await B.post('/api/dados/importar', {...e.j, dados: {...e.j.dados, auth: {contas: {}}, 'pf_x/d/cfg': {}}});
  assert.equal(ok.status, 200); assert.equal(ok.j.documentos, n); assert.equal(ok.j.ignorados, 2);
  const log = await superusuario(c => c.query(`SELECT acao FROM auditoria WHERE acao IN ('dados.exportacao','dados.importacao')`));
  assert.deepEqual([...new Set(log.rows.map(x => x.acao))].sort(), ['dados.exportacao', 'dados.importacao']);
});

test('cotações pelo servidor: endereço fixo, códigos validados, chave nunca vai para o navegador, limite diário', async () => {
  let r = await A.get('/api/cotacoes/cripto?ids=bitcoin,brz');
  assert.equal(r.status, 200);
  assert.equal(r.j.structuredContent.coins[0].current_price, 500000);
  assert.equal(r.j.structuredContent.coins[0].extra, undefined, 'só os campos necessários');
  for (const ids of ['https://evil.com', 'bitcoin&vs_currency=usd', '../../admin', 'a'.repeat(80), '']) assert.equal((await A.get('/api/cotacoes/cripto?ids=' + encodeURIComponent(ids))).status, 400, ids);
  for (const s of ['PETR4&token=x', 'http://evil', '../x', Array.from({length: 40}, (_, i) => 'ABCD' + (i + 1)).join(',')]) assert.equal((await A.get('/api/cotacoes/b3?simbolos=' + encodeURIComponent(s))).status, 400, s);
  // sem token configurado, a B3 avisa e não chama ninguém
  r = await A.get('/api/cotacoes/b3?simbolos=PETR4');
  assert.equal(r.status, 503); assert.equal(r.j.message, 'SERVER_NOT_CONFIGURED');
  assert.ok(chamadas.every(c => c.url.startsWith('https://api.coingecko.com/api/v3/coins/markets?vs_currency=brl&ids=')));
  // limite diário (12 no ambiente de teste); o cache evita gastar com a mesma consulta
  for (let i = 0; i < 4; i++) await A.get('/api/cotacoes/cripto?ids=bitcoin');
  const antes = chamadas.length;
  let ult;
  for (let i = 0; i < 14; i++) ult = await B.get(`/api/cotacoes/cripto?ids=moeda-${i}`);
  assert.equal(ult.status, 429); assert.match(ult.j.msg, /limite diário/);
  assert.ok(chamadas.length - antes <= 12);
  const al = await superusuario(c => c.query(`SELECT nivel FROM alertas WHERE tipo = 'uso_api'`));
  assert.ok(al.rows.some(x => x.nivel === 'critico'));
  const anon = await new Navegador(S.base).preparar();
  assert.equal((await anon.get('/api/cotacoes/cripto?ids=bitcoin')).status, 401);
});
