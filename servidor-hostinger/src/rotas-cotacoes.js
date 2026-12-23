// Cotações buscadas pelo servidor. As chaves das APIs ficam só aqui, em variáveis de ambiente.
// Os endereços são fixos e os códigos são validados: o navegador não consegue fazer o servidor chamar outro site.
import express from 'express';
import {cfg} from './config.js';
import {q, um, tx} from './db.js';
import {falha, log} from './util.js';
import {alertar} from './auditoria.js';
import {limite, exigirSessao} from './seguranca.js';

export const r = express.Router();
r.use(exigirSessao);
r.use(limite('cotacoes', 30, 60000, req => req.usuario.id));

const cache = new Map();
const doCache = (k, ms) => { const c = cache.get(k); return c && Date.now() - c.t < ms ? c.v : null; };
setInterval(() => { const agora = Date.now(); for (const [k, c] of cache) if (agora - c.t > 3600000) cache.delete(k); }, 600000).unref();

// limite diário de chamadas às APIs pagas, para não ter cobrança inesperada
async function gastar(provedor) {
  const n = await tx(async c => {
    await c.query('INSERT INTO uso_diario (dia, chave, vezes) VALUES (UTC_DATE(), $1, 1) ON DUPLICATE KEY UPDATE vezes = vezes + 1', ['cotacoes:' + provedor]);
    return +(await c.query('SELECT vezes FROM uso_diario WHERE dia = UTC_DATE() AND chave = $1', ['cotacoes:' + provedor])).rows[0].vezes;
  });
  const lim = cfg.cotacoesLimiteDia;
  if (n === Math.ceil(lim * 0.8)) alertar('uso_api', 'aviso', `As cotações (${provedor}) já usaram 80% do limite diário de ${lim} chamadas.`).catch(() => {});
  if (n > lim) {
    if (n === lim + 1) alertar('uso_api', 'critico', `Limite diário de ${lim} chamadas às cotações (${provedor}) atingido. Novas buscas ficam bloqueadas até amanhã.`).catch(() => {});
    falha(429, 'rate_limited', 'O limite diário de buscas de cotações foi atingido. Tente amanhã ou informe o preço à mão.');
  }
}
async function situacao(nome, ok, erro) {
  if (ok) return q(`INSERT INTO integracoes (nome, ultimo_ok, falhas_seguidas) VALUES ($1, NOW(3), 0) ON DUPLICATE KEY UPDATE ultimo_ok = NOW(3), falhas_seguidas = 0`, [nome]);
  const r1 = await tx(async c => {
    await c.query(`INSERT INTO integracoes (nome, ultima_falha, erro, falhas_seguidas) VALUES ($1, NOW(3), $2, 1) ON DUPLICATE KEY UPDATE ultima_falha = NOW(3), erro = $2, falhas_seguidas = falhas_seguidas + 1`, [nome, String(erro).slice(0, 300)]);
    return (await c.query('SELECT falhas_seguidas FROM integracoes WHERE nome = $1', [nome])).rows[0];
  });
  if (r1.falhas_seguidas === 3) alertar('integracao', 'aviso', `A integração ${nome} falhou 3 vezes seguidas. Último erro: ${String(erro).slice(0, 200)}`).catch(() => {});
}
async function buscar(url, headers, nome) {
  let r1;
  try { r1 = await fetch(url, {headers: {accept: 'application/json', ...headers}, redirect: 'error', signal: AbortSignal.timeout(8000)}); }
  catch (e) { await situacao(nome, false, 'rede: ' + e.message); falha(502, 'upstream_error', 'Não foi possível buscar as cotações agora.'); }
  const texto = await r1.text();
  if (texto.length > 2000000) { await situacao(nome, false, 'resposta grande demais'); falha(502, 'upstream_error', 'Resposta inesperada do serviço de cotações.'); }
  let j = null; try { j = JSON.parse(texto); } catch {}
  return {status: r1.status, ok: r1.ok, j};
}

const CG_ID = /^[a-z0-9-]{1,60}$/;
r.get('/cripto', async (req, res) => {
  const ids = [...new Set(String(req.query.ids || '').split(',').map(s => s.trim()).filter(Boolean))].sort();
  if (!ids.length || ids.length > 30 || ids.some(i => !CG_ID.test(i))) falha(400, 'invalid_argument', 'Lista de moedas inválida.');
  const reais = ids.filter(i => i !== 'brz' && i !== 'brla-digital-brla'), k = 'cg:' + reais.join(',');
  let coins = doCache(k, 60000);
  if (!coins && reais.length) {
    await gastar('coingecko');
    const h = cfg.coingeckoKey ? {'x-cg-demo-api-key': cfg.coingeckoKey} : {};
    const {status, ok, j} = await buscar('https://api.coingecko.com/api/v3/coins/markets?vs_currency=brl&ids=' + encodeURIComponent(reais.join(',')), h, 'coingecko');
    if (!ok || !Array.isArray(j)) { await situacao('coingecko', false, 'HTTP ' + status); falha(status === 429 ? 429 : 502, status === 429 ? 'rate_limited' : 'upstream_error', 'Não foi possível buscar as cotações de cripto agora.'); }
    await situacao('coingecko', true);
    coins = j.slice(0, 30).map(c => ({id: String(c.id), symbol: String(c.symbol || ''), name: String(c.name || ''), current_price: Number(c.current_price) || 0, price_change_percentage_24h: Number.isFinite(c.price_change_percentage_24h) ? c.price_change_percentage_24h : null, last_updated: String(c.last_updated || '')}));
    cache.set(k, {t: Date.now(), v: coins});
  }
  res.json({structuredContent: {coins: [...(coins || []), {id: 'brz', current_price: 1, price_change_percentage_24h: 0}]}});
});

const B3 = /^(\^BVSP|IFIX|[A-Z]{4}\d{1,2}|[A-Z0-9]{4,6})$/;
r.get('/b3', async (req, res) => {
  const syms = [...new Set(String(req.query.simbolos || '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean))].sort();
  if (!syms.length || syms.length > 30 || syms.some(s => !B3.test(s))) falha(400, 'invalid_argument', 'Lista de ativos inválida.');
  if (!cfg.brapiToken) return res.status(503).json({code: 'tool_error', status: 401, message: 'SERVER_NOT_CONFIGURED', msg: 'As cotações da B3 não estão configuradas no servidor.'});
  const k = 'bp:' + syms.join(',');
  let results = doCache(k, 5 * 60000);
  if (!results) {
    await gastar('brapi');
    const {status, ok, j} = await buscar('https://brapi.dev/api/v2/stocks/quote?symbols=' + encodeURIComponent(syms.join(',')), {authorization: 'Bearer ' + cfg.brapiToken}, 'brapi');
    if (!ok) {
      const cod = String((j && (j.code || j.error)) || '');
      const tipo = status === 401 ? 'AUTH_INVALID' : status === 403 || /PLAN|FEATURE/i.test(cod) ? 'PLAN_LIMIT' : status === 429 ? 'RATE_LIMITED' : status === 404 ? 'NO_DATA' : 'UPSTREAM';
      await situacao('brapi', false, `HTTP ${status} ${tipo}`);
      if (status === 401) alertar('integracao', 'critico', 'O token da brapi foi recusado. Troque BRAPI_TOKEN no servidor.').catch(() => {});
      log('aviso', 'brapi recusou', {status, tipo});
      return res.status(502).json({code: 'tool_error', status, message: tipo, msg: 'Não foi possível buscar as cotações da B3 agora.'});
    }
    await situacao('brapi', true);
    results = [];
    const ver = (x, d) => {
      if (!x || typeof x !== 'object' || d > 6 || results.length > 60) return;
      if (Array.isArray(x)) return x.forEach(y => ver(y, d + 1));
      const sym = x.requestedSymbol || x.symbol, dd = x.data && typeof x.data === 'object' && x.data.regularMarketPrice != null ? x.data : x;
      if (sym && dd.regularMarketPrice != null) { results.push({symbol: String(sym).slice(0, 20), regularMarketPrice: Number(dd.regularMarketPrice) || 0, regularMarketChangePercent: Number.isFinite(dd.regularMarketChangePercent) ? dd.regularMarketChangePercent : null, regularMarketTime: String(dd.regularMarketTime || '').slice(0, 40)}); return; }
      for (const v of Object.values(x)) ver(v, d + 1);
    };
    ver(j, 0);
    cache.set(k, {t: Date.now(), v: results});
  }
  res.json({structuredContent: {results}});
});
