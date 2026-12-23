<script>
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const pad = n => String(n).padStart(2, '0');
const BRL = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
const r2 = v => Math.round((v || 0) * 100) / 100;
const money = v => BRL.format(r2(v));
const kfmt = v => { const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e6 ? s + (a / 1e6).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + ' mi' : a >= 1e3 ? s + (a / 1e3).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + ' mil' : s + Math.round(a); };
const pctf = v => Number.isFinite(v) ? (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('pt-BR', {minimumFractionDigits: 1, maximumFractionDigits: 1}) + '%' : '—';
const pct0 = v => Number.isFinite(v) ? (v * 100).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '%' : '—';
const qtyf = v => (v || 0).toLocaleString('pt-BR', {maximumFractionDigits: 8});
const pricef = v => v >= 1 ? money(v) : 'R$ ' + (v || 0).toLocaleString('pt-BR', {maximumFractionDigits: 6});
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mi = s => { const [y, m] = String(s).split('-').map(Number); return y * 12 + m - 1; };
const ms = i => Math.floor(i / 12) + '-' + pad(i % 12 + 1);
const ml = i => MES[i % 12] + ' de ' + Math.floor(i / 12);
const mc = i => MES[i % 12].slice(0, 3);
const mcy = i => mc(i) + '/' + String(Math.floor(i / 12)).slice(2);
const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const hoje = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const dim = i => new Date(Math.floor(i / 12), i % 12 + 1, 0).getDate();
const dayIn = (i, d) => ms(i) + '-' + pad(Math.min(Math.max(1, d | 0), dim(i)));
const dmy = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
const mOf = s => mi(String(s).slice(0, 7));
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dias = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const when = t => { if (!t) return ''; const d = new Date(t); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const num = s => { s = String(s ?? '').trim().replace(/\s|R\$/g, ''); if (!s) return NaN; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = Number(s); return Number.isFinite(n) ? n : NaN; };
const numq = s => { s = String(s ?? '').trim().replace(/\s/g, ''); if (!s) return NaN; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = Number(s); return Number.isFinite(n) ? n : NaN; };
const fin = v => typeof v === 'number' && Number.isFinite(v) ? v : null;
const edv = v => v ? String(r2(v)).replace('.', ',') : '';
const edq = v => v ? v.toLocaleString('pt-BR', {useGrouping: false, maximumFractionDigits: 10}) : '';
const loose = t => { t = String(t || ''); try { return JSON.parse(t); } catch {} const a = t.search(/[[{]/), b = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']')); if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} } return null; };
const load = k => { try { return localStorage.getItem('cf.' + k); } catch { return null; } };
const store = (k, v) => { try { v == null ? localStorage.removeItem('cf.' + k) : localStorage.setItem('cf.' + k, v); } catch {} };
const ico = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
/* menu de três pontinhos: itens = [atributo, ícone, texto, perigoso] */
const kebab = items => `<div class="kb"><button type="button" class="kbb" aria-haspopup="menu" aria-expanded="false" aria-label="Mais ações" title="Mais ações">${ico('ellipsis')}</button><div class="kbm" role="menu" hidden>${items.filter(Boolean).map(([a, ic, t, n]) => `<button type="button" role="menuitem" tabindex="-1" class="kbi${n ? ' n' : ''}" ${a}>${ico(ic)}<span>${esc(t)}</span></button>`).join('')}</div></div>`;

const DEFC = window.__DEFC || {};
const CATR = ['Salário', 'VA', 'VR', '13º salário', 'Férias', 'PLR', 'Bônus', 'Restituição do IR', 'Rendimentos', 'Dividendos e juros', 'Renda extra', 'Aluguel recebido', 'Reembolso', 'Venda de bens', 'Presente recebido', 'Outras receitas'];
const CATD = ['Dia a dia', 'Mercado', 'Restaurantes e delivery', 'Moradia', 'Contas da casa', 'Celular e internet', 'Transporte', 'Carro', 'Saúde', 'Farmácia', 'Academia e esporte', 'Corrida', 'Educação', 'Assinaturas', 'Lazer', 'Viagens', 'Roupas e calçados', 'Compras', 'Eletrônicos', 'Presentes', 'Pets', 'Cuidados pessoais', 'Impostos e taxas', 'Seguros', 'Doações', 'Outras despesas'];
const CG = 'CoinGecko', CGT = 'get-coin-markets';
const CGID = {BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', USDT: 'tether', USDC: 'usd-coin', XRP: 'ripple', BNB: 'binancecoin', ADA: 'cardano', DOGE: 'dogecoin', LTC: 'litecoin', DOT: 'polkadot', LINK: 'chainlink', AVAX: 'avalanche-2', TRX: 'tron'};
const B3SUG = ['PETR4', 'VALE3', 'ITUB4', 'BBAS3', 'BBDC4', 'WEGE3', 'ABEV3', 'B3SA3', 'TAEE11', 'BOVA11', 'IVVB11', 'SMAL11', 'HGLG11', 'MXRF11', 'KNRI11', 'XPML11'];
const VIEWS = {inicio: 'Visão geral', insights: 'Insights', receitas: 'Receitas', despesas: 'Despesas', fixos: 'Assinaturas', parcelas: 'Parcelamentos', cartoes: 'Cartões', orcamento: 'Orçamento', metas: 'Metas', investimentos: 'Investimentos', config: 'Configurações'};
const S = {mes: mOf(hoje()), cfg: null, lanc: {}, rec: {}, ops: {}, metas: {}, cot: {}, pagas: {}, live: {}, liveAt: 0, lv: 'wait', web: false, webBusy: false, wctl: null, srcs: [], ready: new Set(), ro: false, note: '', open: new Set(), rq: '', dq: '', df: 'todas', dc: '', pf: 'ativas', ps: load('ps') || 'fim:1', pc: '', ds: load('ds') || 'venc:1', perfil: null, uns: [], uiPend: {}};
let db = null, uid = null, mcp = null, smp = null, unw = null;

/* ---------- armazenamento ---------- */
/* cada conta tem sua área; a primeira conta criada fica com os dados que já existiam (caminhos antigos) */
const R = {base: () => db.doc(`data/users/${uid}/pf_${S.perfil}`), cfg: () => S.perfil ? R.base().collection('d').doc('cfg') : db.doc(`data/users/${uid}/cfg`), cot: () => S.perfil ? R.base().collection('d').doc('cot') : db.doc(`data/users/${uid}/cot`), pagas: () => S.perfil ? R.base().collection('d').doc('pagas') : db.doc(`data/users/${uid}/pagas`), col: n => (S.perfil ? R.base() : db.doc(`data/users/${uid}/lists`)).collection(n), auth: () => db.doc(`data/users/${uid}/auth`)};
const chain = new Map();
const serial = (k, fn) => { const p = (chain.get(k) || Promise.resolve()).catch(() => {}).then(fn); chain.set(k, p); return p; };
const okw = () => { if (!db || !uid) throw {code: 'offline'}; if (S.ro) throw {code: 'invalid_argument'}; };
/* histórico desta sessão: guarda como cada documento estava antes de mudar, para o botão de desfazer */
const HIST = []; let histMute = 0, histCur = null;
const histSkip = (r, data) => histMute > 0 || /\/(cot|auth)$/.test(r.path) || (!!data && /\/cfg$/.test(r.path) && Object.keys(data).every(k => k === 'ui'));
function histRec(r, s) {
  const now = Date.now(); if (!histCur || now - histCur.t > 1500 || HIST[HIST.length - 1] !== histCur) { histCur = {at: now, t: now, lbl: '', w: []}; HIST.push(histCur); if (HIST.length > 40) HIST.shift(); }
  histCur.t = now; if (!histCur.w.some(w => w.p === r.path)) histCur.w.push({p: r.path, r, b: s && s.exists ? JSON.parse(JSON.stringify(s.data())) : null});
  if (typeof histUI === 'function') setTimeout(histUI, 0);
}
function histLbl(desde, txt, forte) { for (const g of HIST) if (g.at >= desde && (forte || !g.lbl)) g.lbl = String(txt).slice(0, 90); if (typeof histUI === 'function') histUI(); }
async function merge(r, data) { okw(); return serial(r.path, async () => { const s = await r.get(); if (!histSkip(r, data)) histRec(r, s); if (s.exists) return r.update(data); if (s.metadata && s.metadata.fromCache) throw {code: 'unavailable'}; return r.set(data); }); }
async function put(r, data) { okw(); return serial(r.path, async () => { if (!histSkip(r)) histRec(r, await r.get()); return r.set(data); }); }
async function del(r) { okw(); return serial(r.path, async () => { if (!histSkip(r)) histRec(r, await r.get()); return r.delete(); }); }
const failMsg = e => ({offline: 'Abra esta página no Claude, com sua conta, para salvar.', quota_exceeded: 'O espaço de dados desta página acabou. Apague itens antigos para continuar.', invalid_argument: 'Não foi possível salvar: seu acesso a esta página é só de leitura.', revoked: 'A conexão com seus dados caiu. Recarregue a página.'})[e && e.code] || (e && e.msg) || 'Não foi possível salvar agora. Verifique a conexão e tente de novo.';
const aviso = m => { const a = $('#aviso'); a.textContent = m || S.note || ''; a.hidden = !a.textContent; };

function sub() {
  const need = 7, slow = S.slowT = setTimeout(() => { if (S.ready.size < need) aviso('Seus dados estão demorando para carregar. O que aparece pode estar desatualizado.'); }, 10000);
  const ok = (k, s) => { if (!s.metadata || !s.metadata.fromCache) { S.ready.add(k); if (S.ready.size >= need) { clearTimeout(slow); aviso(''); } } draw(); };
  const bad = k => e => { S.ready.add(k); aviso(e && e.code === 'revoked' ? 'A conexão com seus dados caiu. Recarregue a página.' : 'Parte dos seus dados não carregou. Recarregue a página para tentar de novo.'); draw(); };
  const one = (k, r, f) => S.uns.push(r.onSnapshot(s => { f(s.exists ? s.data() : null); ok(k, s); }, bad(k)));
  const many = k => S.uns.push(R.col(k).onSnapshot(q => { const o = {}; for (const d of q.docs) o[d.id] = d.data(); S[k] = o; ok(k, q); }, bad(k)));
  one('cfg', R.cfg(), d => { S.cfg = d; });
  one('cot', R.cot(), d => { S.cot = d || {}; });
  one('pagas', R.pagas(), d => { S.pagas = d || {}; });
  for (const k of ['lanc', 'rec', 'ops', 'metas']) many(k);
}

/* ---------- regras ---------- */
const cards = () => { const c = S.cfg && S.cfg.cards, src = c && Object.keys(c).length ? c : DEFC, o = {}; for (const k of Object.keys(src).sort((a, b) => ((src[a] || {}).ord || 9) - ((src[b] || {}).ord || 9))) if (src[k] && src[k].nome) o[k] = src[k]; return o; };
const orcs = () => { const o = {}; for (const [k, x] of Object.entries((S.cfg && S.cfg.orc) || {})) if (x && x.c && x.v > 0) o[x.c] = {k, v: x.v}; return o; };
const custom = t => ((S.cfg && S.cfg.cats && S.cfg.cats[t]) || []).filter(Boolean);
let memo = new Map(), entC = null;
function ents() { if (entC) return entC; const out = []; for (const m in S.lanc) { const it = (S.lanc[m] && S.lanc[m].items) || {}; for (const id in it) { const e = it[id]; if (e && e.d && e.v > 0) out.push({...e, id, m}); } } return (entC = out); }
const recs = () => Object.entries(S.rec).filter(([, r]) => r && r.v > 0 && r.ini).map(([id, r]) => ({...r, id}));
const cats = t => { const s = new Set(t === 'r' ? CATR : CATD); for (const c of custom(t)) s.add(c); for (const x of ents()) if (x.t === t && x.cat) s.add(x.cat); for (const r of recs()) if (r.t === t && r.cat) s.add(r.cat); return [...s]; };
function occ(r, i) {
  if (i < mi(r.ini) || (r.fim && i > mi(r.fim)) || (r.skip || []).includes(ms(i))) return null;
  const o = r.ov && r.ov[ms(i)] && typeof r.ov[ms(i)] === 'object' ? r.ov[ms(i)] : null, g = (k, b) => o && o[k] != null ? o[k] : b;
  return {id: r.id + '@' + ms(i), rid: r.id, t: r.t, desc: g('desc', r.desc), v: g('v', r.v), cat: g('cat', r.cat), pg: g('pg', r.pg), d: dayIn(i, g('dia', r.dia) || 1), n: 1, fixo: true, ajuste: !!o, c: r.c};
}
const dueOf = (d, c) => { const [y, m, dd] = d.split('-').map(Number); let i = y * 12 + m - 1; if (dd >= c.fecha) i++; return c.vence > c.fecha ? i : i + 1; };
const parc = (v, n, k) => { const c = Math.round(v * 100), b = Math.floor(c / n); return k === 0 ? (c - b * (n - 1)) / 100 : b / 100; };
const iniM = () => S.cfg && S.cfg.ini ? mi(S.cfg.ini) : -1e9;

function mm(i) {
  if (memo.has(i)) return memo.get(i);
  const C = cards(), rec = [], des = [], fat = {}, i0 = iniM();
  for (const k in C) fat[k] = {items: [], total: 0};
  const toF = (k, it) => { fat[k].items.push(it); fat[k].total = r2(fat[k].total + it.val); };
  for (const e of ents()) {
    if (e.t === 'r') { if (mOf(e.d) === i) rec.push(e); continue; }
    const c = C[e.pg];
    if (!c) { if (mOf(e.d) === i) des.push({...e, val: e.v}); continue; }
    const n = Math.max(1, e.n | 0), k = i - dueOf(e.d, c), p0 = Math.max(1, e.p0 | 0) - 1;
    if (k >= p0 && k < n && i >= i0) toF(e.pg, {...e, val: parc(e.v, n, k), parc: n > 1 ? (k + 1) + '/' + n : ''});
  }
  for (const r of recs()) {
    const o = occ(r, i);
    if (r.t === 'r') { if (o) rec.push({...o, val: o.v}); continue; }
    if (o && !C[o.pg]) des.push({...o, val: o.v});
    for (const j of [i - 2, i - 1, i]) { const oj = j === i ? o : occ(r, j), c = oj && C[oj.pg]; if (c && dueOf(oj.d, c) === i) toF(oj.pg, {...oj, val: oj.v, parc: ''}); }
  }
  const all = [...des, ...Object.values(fat).flatMap(f => f.items)], cat = {};
  for (const x of all) { const c = x.cat || 'Outras despesas'; cat[c] = r2((cat[c] || 0) + x.val); }
  const receitas = r2(rec.reduce((s, x) => s + x.v, 0)), contas = r2(des.reduce((s, x) => s + x.val, 0)), faturas = r2(Object.values(fat).reduce((s, f) => s + f.total, 0));
  const fixas = r2(all.filter(x => x.fixo).reduce((s, x) => s + x.val, 0)), parcs = r2(all.filter(x => x.parc).reduce((s, x) => s + x.val, 0));
  const o = {i, rec, des, fat, all, receitas, contas, faturas, despesas: r2(contas + faturas), saldo: r2(receitas - contas - faturas), cat, fixas, parcs};
  memo.set(i, o);
  return o;
}
function fatInfo(k, i) { const c = cards()[k], venc = dayIn(i, c.vence), fech = c.vence > c.fecha ? dayIn(i, c.fecha) : dayIn(i - 1, c.fecha), t = hoje(), paga = !!(S.pagas && S.pagas[k + ':' + ms(i)]); return {venc, fech, paga, st: paga ? 'Paga' : t > venc ? 'Vencida' : t >= fech ? 'Fechada' : 'Aberta'}; }
function limUsed(k) {
  const c = cards()[k], o = dueOf(hoje(), c), t = hoje(), i0 = iniM(), open = j => j >= i0 && (j >= o || (j === o - 1 && !fatInfo(k, j).paga));
  let u = 0;
  for (const e of ents()) if (e.t === 'd' && e.pg === k) { const n = Math.max(1, e.n | 0), f = dueOf(e.d, c); for (let x = Math.max(1, e.p0 | 0) - 1; x < n; x++) if (open(f + x)) u += parc(e.v, n, x); }
  for (const r of recs()) if (r.t === 'd') for (const j of [o - 3, o - 2, o - 1, o]) { const oc = occ(r, j); if (oc && oc.pg === k && oc.d <= t && open(dueOf(oc.d, c))) u += oc.v; }
  return r2(u);
}
function logOf(i) { const L = []; for (const e of ents()) if (mOf(e.d) === i) L.push(e); for (const r of recs()) { const o = occ(r, i); if (o) L.push(o); } return L.sort((a, b) => b.d.localeCompare(a.d) || (b.c || 0) - (a.c || 0)); }
/* compras parceladas: situação no mês i */
function parcInfo(e, i) {
  const c = cards()[e.pg]; if (!c) return null;
  const n = Math.max(1, e.n | 0), p0 = Math.max(1, e.p0 | 0) - 1, f0 = dueOf(e.d, c), last = f0 + n - 1, k = i - f0, from = Math.max(p0, k, iniM() - f0);
  let falta = 0; for (let x = from; x < n; x++) falta += parc(e.v, n, x);
  return {c, n, p0, f0, last, k, atual: k >= p0 && k < n && i >= iniM() ? parc(e.v, n, k) : 0, rest: Math.max(0, n - from), falta: r2(falta)};
}
const parcList = () => ents().filter(e => e.t === 'd' && cards()[e.pg] && (e.n | 0) > 1);
function quote(at, cls) {
  const L = S.live[at], q = S.cot && S.cot[at];
  if (cls === 'cripto' && L && Date.now() - S.liveAt < 20 * 6e4) return {p: L.p, ch: L.ch, src: 'live', t: S.liveAt};
  if (q && q.p > 0) return q;
  if (cls === 'cripto' && L) return {p: L.p, ch: L.ch, src: 'live', t: S.liveAt};
  return null;
}
function carteira(skip) {
  const ops = Object.entries(S.ops).filter(([id, o]) => o && o.st !== 'plan' && o.q > 0 && id !== skip).map(([id, o]) => ({...o, id})).sort((a, b) => String(a.d).localeCompare(String(b.d)) || (a.c || 0) - (b.c || 0)), P = {};
  for (const o of ops) {
    const p = P[o.at] || (P[o.at] = {at: o.at, cls: o.cls, q: 0, custo: 0, real: 0});
    if (o.tipo === 'v') { const pm = p.q > 0 ? p.custo / p.q : 0, qq = Math.min(o.q, p.q); p.real += qq * o.p - (o.tx || 0) - pm * qq; p.custo -= pm * qq; p.q -= qq; if (p.q < 1e-12) { p.q = 0; p.custo = 0; } }
    else { p.custo += o.q * o.p + (o.tx || 0); p.q += o.q; }
  }
  return Object.values(P).map(p => { const pr = quote(p.at, p.cls), val = pr ? p.q * pr.p : null; return {...p, pm: p.q ? p.custo / p.q : 0, pr, val, res: val == null ? null : val - p.custo}; });
}
const plans = () => Object.entries(S.ops).filter(([, o]) => o && o.st === 'plan').map(([id, o]) => ({...o, id})).sort((a, b) => (a.c || 0) - (b.c || 0));
const qlab = q => !q ? 'informar preço' : q.src === 'live' ? 'ao vivo' : q.src === 'web' ? 'web, ' + String(q.quando || when(q.t)).replace(/\/20(\d\d)\b/, '/$1').slice(0, 16) : 'manual, ' + when(q.t).slice(0, 5);
const metasList = () => { const now = mOf(hoje()); return Object.entries(S.metas).filter(([, m]) => m && m.alvo > 0).map(([id, m]) => { const g = r2(Object.values(m.ap || {}).filter(Boolean).reduce((s, a) => s + (a.v || 0), 0)), meses = m.prazo ? Math.max(1, mi(m.prazo) - now + 1) : 0, falta = Math.max(0, m.alvo - g); return {...m, id, g, falta, meses, mensal: meses ? falta / meses : 0, p: Math.max(0, Math.min(1, g / m.alvo))}; }).sort((a, b) => (a.c || 0) - (b.c || 0)); };
