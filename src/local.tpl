<script>
{
/* Versão em arquivo: os dados ficam salvos no próprio navegador (localStorage). */
const KEY = 'cf.dados', U = 'data/users/local', subs = [];
let store = new Map();
const readLS = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return new Map(Object.entries(o && typeof o === 'object' ? o : {})); } catch { return new Map(); } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(store))); } catch (e) { throw {code: 'quota_exceeded'}; } };
store = readLS();
const cp = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
const frz = o => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(frz); } return o; };
const md = {fromCache: false, hasPendingWrites: false};
const sd = p => { const d = store.get(p); return {id: p.split('/').pop(), exists: d !== undefined, data: () => frz(cp(d)), metadata: md}; };
const inCol = (c, p) => p.startsWith(c + '/') && !p.slice(c.length + 1).includes('/');
const sc = c => { const docs = [...store.keys()].filter(p => inCol(c, p)).sort().map(sd); return {docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: md}; };
const fire = s => s.cb(s.d ? sd(s.p) : sc(s.p));
const tell = p => setTimeout(() => { for (const s of subs) if (s.d ? s.p === p : inCol(s.p, p)) fire(s); }, 0);
const tellAll = () => setTimeout(() => { for (const s of subs) fire(s); }, 0);
const mg = (a, b) => { for (const k of Object.keys(b)) { const v = b[k]; if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) mg(a[k], v); else a[k] = cp(v); } return a; };
const doc = p => ({id: p.split('/').pop(), path: p,
  get: async () => sd(p),
  set: async x => { const old = store.get(p); store.set(p, cp(x)); try { save(); } catch (e) { old === undefined ? store.delete(p) : store.set(p, old); throw e; } tell(p); },
  update: async x => { if (!store.has(p)) throw {code: 'invalid_argument'}; const old = cp(store.get(p)); store.set(p, mg(store.get(p), x)); try { save(); } catch (e) { store.set(p, old); throw e; } tell(p); },
  delete: async () => { store.delete(p); save(); tell(p); },
  onSnapshot: cb => { const s = {d: 1, p, cb}; subs.push(s); setTimeout(() => fire(s), 0); return () => { s.cb = () => {}; }; },
  collection: n => col(p + '/' + n)});
const col = p => ({path: p, doc: id => doc(p + '/' + (id || Math.random().toString(36).slice(2))),
  get: async () => sc(p), onSnapshot: cb => { const s = {d: 0, p, cb}; subs.push(s); setTimeout(() => fire(s), 0); return () => { s.cb = () => {}; }; }});
/* outra aba deste mesmo arquivo mudou os dados */
addEventListener('storage', e => { if (e.key === KEY) { store = readLS(); tellAll(); } });

/* cotação de cripto direto da API pública do CoinGecko, em reais */
const cgFetch = async ids => {
  const real = (ids || []).filter(i => i !== 'brz' && i !== 'brla-digital-brla');
  let r;
  try { r = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=brl&ids=' + encodeURIComponent(real.join(','))); } catch { throw {code: 'upstream_error'}; }
  if (!r.ok) throw {code: r.status === 429 ? 'rate_limited' : 'upstream_error'};
  const a = await r.json();
  return {structuredContent: {coins: [...(Array.isArray(a) ? a : []), {id: 'brz', current_price: 1, price_change_percentage_24h: 0}]}};
};
/* cotações da B3 direto da API da brapi (token opcional, salvo só neste navegador) */
const brapi = async (syms, tok) => {
  const u = 'https://brapi.dev/api/v2/stocks/quote?symbols=' + encodeURIComponent(syms.join(',')) + (tok ? '&token=' + encodeURIComponent(tok) : '');
  let r; try { r = await fetch(u); } catch { throw {code: 'rede'}; }
  let j = null; try { j = await r.json(); } catch {}
  if (!r.ok) throw {code: 'tool_error', status: r.status, message: String((j && (j.code || j.message)) || 'HTTP ' + r.status).slice(0, 300)};
  return {structuredContent: j};
};
const mcp = {
  describeTool: async () => ({inputSchema: null}),
  callTool: async (s, t, inp) => cgFetch(inp && inp.ids),
  watchTool: (s, t, inp, cb, o) => {
    let stop = false, tm = 0;
    const run = async () => { try { const res = await cgFetch(inp && inp.ids); if (!stop) cb({type: 'data', result: res}); } catch (e) { if (!stop) cb({type: 'error', error: {code: (e && e.code) || 'upstream_error'}}); } if (!stop) tm = setTimeout(run, (o && o.refetchInterval) || 60000); };
    run();
    return () => { stop = true; clearTimeout(tm); };
  }
};

/* cópia de segurança */
const pre = U + '/';
const exportar = () => { const o = {}; for (const [p, d] of store) if (p.startsWith(pre)) o[p.slice(pre.length)] = d; return {app: 'controle-financeiro', versao: 1, criado: new Date().toISOString(), dados: o}; };
const importar = j => {
  if (!j || j.app !== 'controle-financeiro' || !j.dados || typeof j.dados !== 'object') throw {msg: 'Esse arquivo não é uma cópia de segurança deste controle financeiro.'};
  const n = new Map();
  for (const [k, d] of Object.entries(j.dados)) if (/^(auth|cfg|cot|pagas|lists\/(lanc|rec|ops|metas)\/[^/]+|pf_[a-z0-9]+\/(d\/(cfg|cot|pagas)|(lanc|rec|ops|metas)\/[^/]+))$/.test(k) && d && typeof d === 'object') n.set(pre + k, d);
  /* cópia vinda do Claude ou do site não traz contas: mantém a conta de entrada (e as outras contas) deste navegador */
  const temAuth = 'auth' in j.dados, temPf = Object.keys(j.dados).some(k => k.startsWith('pf_'));
  for (const [p, d] of store) if ((!temAuth && p === pre + 'auth') || (!temPf && p.startsWith(pre + 'pf_'))) n.set(p, d);
  const old = store; store = n;
  try { save(); } catch (e) { store = old; throw e; }
  tellAll();
};
window.__DEFC = {};
window.__LOCAL = {db: {doc, collection: col}, mcp, brapi, exportar, importar};
}
</script>
