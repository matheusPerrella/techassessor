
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
const CATD = ['Dia a dia', 'Mercado', 'Restaurantes e delivery', 'Moradia', 'Contas da casa', 'Celular e internet', 'Transporte', 'Carro', 'Saúde', 'Farmácia', 'Academia e esporte', 'Educação', 'Assinaturas', 'Lazer', 'Viagens', 'Roupas e calçados', 'Compras', 'Eletrônicos', 'Presentes', 'Pets', 'Cuidados pessoais', 'Impostos e taxas', 'Seguros', 'Doações', 'Outras despesas'];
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

/* ---------- desenho ---------- */
let raf = 0;
const draw = () => { memo = new Map(); entC = null; cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
const view = () => { const h = location.hash.slice(1); return VIEWS[h] ? h : 'inicio'; };
const busy = el => { const a = document.activeElement; return !!a && el.contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName); };
const can = () => !!(db && uid && !S.ro);
const kp = (ic, l, v, s, c = '', n = false) => `<div class="kp"><div class="kl"><span class="ki${n ? ' n' : ''}">${ico(ic)}</span>${esc(l)}</div><b class="${c}">${esc(v)}</b><small>${esc(s)}</small></div>`;
const clsTag = c => `<span class="tag ${c === 'cripto' ? 'w' : ''}">${c === 'cripto' ? 'Cripto' : 'B3'}</span>`;
const NOVO = {inicio: 'Novo lançamento', insights: 'Novo lançamento', receitas: 'Nova receita', despesas: 'Nova despesa', fixos: 'Nova assinatura', parcelas: 'Nova compra parcelada', cartoes: 'Nova compra no cartão', orcamento: 'Novo limite', metas: 'Nova meta', investimentos: 'Nova operação', config: 'Novo lançamento'};
const SEMMES = new Set(['metas', 'investimentos', 'config']);
const delta = (a, b, i) => b ? `${pctf((a - b) / Math.abs(b) * 100)} em relação a ${mc(i - 1)}` : `sem valores em ${mc(i - 1)}`;

function render() {
  uiSync();
  setTimeout(() => { maybeWizard(); maybeTour(); }, 0);
  const v = view(), nada = ['lanc', 'rec', 'ops', 'metas'].every(k => !Object.keys(S[k]).length), vazio = can() && ['cfg', 'lanc', 'rec'].every(k => S.ready.has(k)) && !S.cfg && nada;
  $('#pt').textContent = VIEWS[v];
  $('#mesl').textContent = cap1(ml(S.mes));
  $('#mes').hidden = SEMMES.has(v);
  $('#novol').textContent = NOVO[v] || 'Novo lançamento'; $('#novo').hidden = v === 'config'; $('#pers').hidden = !LAYB[v]; histUI();
  for (const a of $$('.nv')) a.setAttribute('aria-current', a.hash === '#' + v ? 'page' : 'false');
  for (const id in VIEWS) $('#' + id).hidden = id !== v;
  const IMP = window.__IMPORT, impv = !!(IMP && can() && S.ready.has('cfg') && !(S.cfg && S.cfg.imp));
  $('#imp').hidden = !impv; $('#start').hidden = !vazio || impv;
  if (impv) $('#impt').textContent = `São ${Object.keys(IMP.rec).length} fixos e ${Object.values(IMP.lanc).reduce((s, m) => s + Object.keys(m.items).length, 0)} compras no cartão.`;
  const FT = can() && !impv && S.ready.has('cfg') && S.ready.has('lanc') && S.ready.has('rec') && (!IMP || (S.cfg && S.cfg.imp)) ? fatPend() : null, fatv = !!FT;
  $('#fat').hidden = !fatv;
  if (fatv) { $('#fath').textContent = `${FT.titulo} pronta para entrar`; $('#fatt').textContent = `Vencimento em ${dmy(FT.venc)}. ${FT.resumo || 'Confira o que muda antes de aplicar.'}`; }
  for (const b of $$('#novo,#ncard,#ncompra,#nvenda,#nplan,[data-nf],#startok')) b.disabled = !can();
  const md = load('mode') || 'auto';
  for (const b of $$('[data-mb]')) b.setAttribute('aria-pressed', b.dataset.mb === md);
  try { ({inicio: rInicio, insights: rInsights, receitas: rReceitas, despesas: rDespesas, fixos: rFixos, parcelas: rParcelas, cartoes: rCartoes, orcamento: rOrc, metas: rMetas, investimentos: rInv, config: rConfig})[v](); }
  catch (e) { console.error(e); aviso('Algo deu errado ao montar esta tela. Recarregue a página.'); }
  layApply(v);
}

function rInicio() {
  const i = S.mes, M = mm(i), A = mm(i - 1), now = mOf(hoje()), hl = $('#hl'), sb = $('#hsub'), tem = M.receitas > 0 || M.despesas > 0;
  if (!db || !uid) { hl.textContent = 'Seu controle financeiro'; sb.textContent = S.note || 'Conectando…'; }
  else if (!(S.ready.has('lanc') && S.ready.has('rec')) && !tem) { hl.textContent = 'Carregando seus dados…'; sb.textContent = ''; }
  else if (!tem) { hl.textContent = `Nada lançado em ${MES[i % 12]}`; sb.textContent = 'Use o botão “Novo lançamento” para registrar receitas e despesas. Para salário e contas fixas, marque “Repetir todo mês”.'; }
  /* com dados no mês, os números ficam só nos quadros abaixo, sem frase repetindo */
  hl.parentNode.hidden = !!(db && uid && tem);
  $('#kpis').innerHTML = kp('circle-arrow-down', 'Receitas', money(M.receitas), delta(M.receitas, A.receitas, i), 'pos') + kp('circle-arrow-up', 'Despesas', money(M.despesas), delta(M.despesas, A.despesas, i), 'neg', true) + kp('wallet', 'Saldo do mês', money(M.saldo), M.saldo >= 0 ? 'o que sobra das receitas' : 'despesas acima das receitas', M.saldo >= 0 ? 'pos' : 'neg', M.saldo < 0) + kp('credit-card', 'Faturas de cartão', money(M.faturas), M.receitas ? `${pct0(M.faturas / M.receitas)} das receitas do mês` : 'vencem neste mês');
  drawChart(); rCatsOpt(M); rVenc(i); rAlerts(M);
}

const nice = v => { const p = 10 ** Math.floor(Math.log10(v)), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
function rCats(M) {
  const O = orcs(), rows = Object.entries(M.cat).filter(([, v]) => v > .004).sort((a, b) => b[1] - a[1]), el = $('#cats');
  if (!rows.length) { el.innerHTML = '<p class="empty">Nenhuma despesa neste mês.</p>'; return; }
  const mx = Math.max(...rows.map(([c, v]) => Math.max(v, O[c] ? O[c].v : 0)));
  el.innerHTML = rows.map(([c, v]) => { const o = O[c]; return `<div class="r"><span>${esc(c)}</span><div class="bar"><i class="${o && v > o.v ? 'n' : ''}" style="width:${v / mx * 100}%"></i>${o ? `<u style="left:${o.v / mx * 100}%"></u>` : ''}</div><span class="num"><b>${money(v)}</b>${o ? `<br><small class="${v > o.v ? 'neg' : 'mut'}">limite ${money(o.v)}</small>` : ''}</span></div>`; }).join('');
}
function rVenc(i) {
  const C = cards(), M = mm(i), L = [];
  for (const k in C) { const f = fatInfo(k, i), v = M.fat[k].total; if (v > 0 || f.paga) L.push({d: f.venc, nm: 'Fatura ' + C[k].nome, sub: `fecha em ${dmy(f.fech)}`, v, tag: f.st, cls: f.st === 'Vencida' ? 'n' : f.st === 'Fechada' ? 'w' : f.st === 'Paga' ? '' : 'g'}); }
  for (const x of M.des) if (x.fixo) L.push({d: x.d, nm: x.desc, sub: x.cat, v: x.val, tag: 'Fixo', cls: 'g'});
  L.sort((a, b) => a.d.localeCompare(b.d));
  $('#venc').innerHTML = L.length ? L.map(x => `<div class="it"><div class="dd">${x.d.slice(8, 10)}<small>${mc(mOf(x.d))}</small></div><div class="nm">${esc(x.nm)}<small>${esc(x.sub)}</small></div><div class="num"><b>${money(x.v)}</b><br><span class="tag ${x.cls}">${esc(x.tag)}</span></div></div>`).join('') : '<p class="empty">Nenhum vencimento neste mês.</p>';
}
function rAlerts(M) {
  const A = [], O = orcs(), C = cards(), t = hoje();
  for (const [c, o] of Object.entries(O)) { const v = M.cat[c] || 0, p = v / o.v; if (p > 1) A.push([2, `${c} passou do limite: ${money(v)} de ${money(o.v)}.`]); else if (p >= .8) A.push([1, `${c} já usou ${Math.round(p * 100)}% do limite de ${money(o.v)}.`]); }
  for (const k in C) { const o = dueOf(t, C[k]); for (const j of [o - 1, o]) { const f = fatInfo(k, j), v = (mm(j).fat[k] || {}).total || 0; if (f.paga || v <= 0) continue; const dd = dias(t, f.venc); if (dd < 0) A.push([2, `A fatura ${C[k].nome} de ${money(v)} venceu em ${dmy(f.venc)} e não está marcada como paga.`]); else if (dd <= 10) A.push([1, `A fatura ${C[k].nome} de ${money(v)} vence ${dd === 0 ? 'hoje' : dd === 1 ? 'amanhã' : `em ${dd} dias (${dmy(f.venc)})`}.`]); } }
  if (M.saldo < 0) A.push([2, `As despesas de ${MES[M.i % 12]} passam as receitas em ${money(-M.saldo)}.`]);
  $('#alerts').innerHTML = A.length ? A.sort((a, b) => b[0] - a[0]).map(([n, s]) => `<li class="${n === 2 ? 'n' : n ? 'w' : ''}">${ico(n ? 'triangle-alert' : 'info')}<span>${esc(s)}</span></li>`).join('') : `<li>${ico('circle-check')}<span>Tudo em ordem neste mês.</span></li>`;
}
const colsHTML = (arr, sel, fmt = kfmt, cls = null, tip = money) => { const mx = Math.max(1e-9, ...arr.map(a => Math.abs(a.v))); return arr.map(a => `<div class="${a.i === sel ? 'on' : ''}"><b>${a.v ? esc(fmt(a.v)) : ''}</b><i class="${cls ? cls(a) : ''}" style="height:${Math.max(2, Math.abs(a.v) / mx * 70)}%" title="${esc(cap1(ml(a.i)) + ': ' + tip(a.v))}"></i><span>${mc(a.i)}</span></div>`).join(''); };

/* ---------- insights ---------- */
const ST = {bom: ['Saudável', ''], aten: ['Atenção', 'w'], alerta: ['Alerta', 'n'], info: ['Para saber', 'g']};
const barsMini = rows => { const mx = Math.max(1e-9, ...rows.map(r => r[1])); return `<div class="bars">${rows.map(([l, v, c]) => `<div class="r"><span>${esc(l)}</span><div class="bar"><i class="${c || ''}" style="width:${v / mx * 100}%"></i></div><span class="num">${money(v)}</span></div>`).join('')}</div>`; };
const splitMini = parts => { const t = parts.reduce((s, p) => s + p[1], 0) || 1; return `<div class="split">${parts.map(p => `<i style="width:${p[1] / t * 100}%;background:var(--${p[2]})"></i>`).join('')}</div><div class="leg">${parts.map(p => `<span><b style="color:var(--${p[2] === 'acc' ? 'acct' : p[2]})">${esc(p[0])}</b> ${money(p[1])} (${pct0(p[1] / t)})</span>`).join('')}</div>`; };
const pctN = v => Math.round(v) + '%';
function rInsights() {
  const i = S.mes, M = mm(i), C = cards(), nm = MES[i % 12], out = [];
  const add = (ic, title, st, val, txt, mini = '', ref = '', act = '', neg = false) => out.push({ic, title, st, val, txt, mini, ref, act, neg});

  const rate = M.receitas > 0 ? M.saldo / M.receitas : null;
  const six = Array.from({length: 6}, (_, k) => { const m = mm(i - 5 + k); return {i: m.i, v: m.receitas ? m.saldo / m.receitas * 100 : 0}; });
  add('piggy-bank', 'Quanto da sua renda sobra?', rate == null ? 'info' : rate >= .2 ? 'bom' : rate >= .05 ? 'aten' : 'alerta', rate == null ? '—' : pct0(rate),
    rate == null ? `Lance as receitas de ${nm} para ver quanto sobra.` : M.saldo >= 0 ? `De cada R$ 100 que entram em ${nm}, sobram ${money(rate * 100)}.` : `Em ${nm}, as despesas passam as receitas: para cada R$ 100 que entram, saem ${money(100 - rate * 100)}.`,
    `<div class="cols">${colsHTML(six, i, pctN, a => a.v < 0 ? 'n' : '', v => pctN(v) + ' de sobra')}</div>`, 'Referência comum: guardar pelo menos 20% do que entra. Entre 5% e 20% já pede atenção.', '', rate != null && rate < .05);

  const ratio = M.receitas > 0 ? M.faturas / M.receitas : null, fc = Object.entries(C).map(([k, c]) => [c.nome, M.fat[k].total]).filter(x => x[1] > 0);
  add('credit-card', 'Quanto os cartões levam da renda?', ratio == null ? 'info' : ratio <= .3 ? 'bom' : ratio <= .5 ? 'aten' : 'alerta', ratio == null ? money(M.faturas) : pct0(ratio),
    `As faturas que vencem em ${nm} somam ${money(M.faturas)}${ratio != null ? `, ou ${pct0(ratio)} do que entra no mês` : ''}.`,
    fc.length ? barsMini(fc) : '', 'Referência comum: até 30% da renda nas faturas. Acima de 50%, o cartão começa a apertar o mês.', '<a class="lnk" href="#cartoes">Ver faturas</a>');

  const P = parcList(), n12 = Array.from({length: 12}, (_, k) => ({i: i + k, v: r2(P.reduce((s, e) => s + (parcInfo(e, i + k) || {}).atual, 0))}));
  const falta = r2(P.reduce((s, e) => s + parcInfo(e, i).falta, 0)), fim = P.reduce((m, e) => Math.max(m, parcInfo(e, i).last), -1e9), pr = M.receitas ? n12[0].v / M.receitas : 0;
  add('layers', 'Quanto já está comprometido em parcelas?', !falta ? 'bom' : pr <= .15 ? 'bom' : pr <= .3 ? 'aten' : 'alerta', money(falta),
    falta ? `É o que falta pagar das compras parceladas, contando de ${nm}. Você fica livre de todas as parcelas em ${ml(fim + 1)}.` : 'Nenhuma compra parcelada em andamento.',
    falta ? `<div class="cols many">${colsHTML(n12, i)}</div>` : '', 'Parcelas são despesas já decididas. Quanto menos parcelas abertas, mais folga nos próximos meses.', '<a class="lnk" href="#parcelas">Ver parcelamentos</a>');

  const fixo = r2(M.fixas + M.parcs), varia = r2(Math.max(0, M.despesas - fixo)), rf = M.receitas ? fixo / M.receitas : null;
  add('repeat', 'Quanto dos gastos é fixo?', rf == null ? 'info' : rf <= .5 ? 'bom' : rf <= .7 ? 'aten' : 'alerta', M.despesas ? pct0(fixo / M.despesas) : '—',
    M.despesas ? `${money(fixo)} das despesas de ${nm} se repetem todo mês ou são parcelas. Os outros ${money(varia)} variam, e é neles que dá para cortar mais rápido.` : `Sem despesas em ${nm}.`,
    M.despesas ? splitMini([['Fixos e parcelas', fixo, 'acc'], ['Variáveis', varia, 'neg']]) : '', 'Referência comum: manter os gastos fixos abaixo de 50% da renda, para sobrar espaço para imprevistos.', '<a class="lnk" href="#despesas">Ver despesas</a>');

  const subs = recs().filter(r => r.t === 'd' && r.cat === 'Assinaturas' && occ(r, i)).sort((a, b) => b.v - a.v), ts = r2(subs.reduce((s, r) => s + r.v, 0));
  add('receipt', 'Quanto vai em assinaturas?', 'info', money(ts) + ' por mês',
    subs.length ? `São ${subs.length} assinaturas, que somam ${money(ts * 12)} por ano. Vale revisar de tempos em tempos o que você ainda usa.` : 'Nenhuma despesa fixa na categoria Assinaturas.',
    subs.length ? barsMini(subs.slice(0, 6).map(r => [r.desc, r.v])) : '');

  const tops = Object.entries(M.cat).sort((a, b) => b[1] - a[1]), [tc, tv] = tops[0] || [], tem3 = [1, 2, 3].some(k => mm(i - k).despesas > 0), avg = tc ? [1, 2, 3].reduce((s, k) => s + (mm(i - k).cat[tc] || 0), 0) / 3 : 0;
  add('target', 'Onde você mais gasta?', tc && tem3 && avg > 0 && tv > avg * 1.2 ? 'aten' : 'info', tc || '—',
    tc ? `${money(tv)} em ${nm}, ${pct0(tv / M.despesas)} de tudo o que saiu.${tem3 ? avg > 0 ? ` Nos 3 meses anteriores a média foi ${money(avg)}.` : ' Nos 3 meses anteriores não houve gasto nessa categoria.' : ''}` : `Sem despesas em ${nm}.`,
    tops.length ? barsMini(tops.slice(0, 5).map(([c, v]) => [c, v])) : '', '', '<a class="lnk" href="#orcamento">Definir limites</a>');

  const F = [1, 2, 3].map(k => mm(i + k)), soma = r2(F.reduce((s, m) => s + m.saldo, 0));
  add('calendar-range', 'Como ficam os próximos 3 meses?', soma < 0 ? 'alerta' : F.every(m => m.saldo >= 0) ? 'bom' : 'aten', money(soma),
    `Se nada mudar, ${MES[(i + 1) % 12]}, ${MES[(i + 2) % 12]} e ${MES[(i + 3) % 12]} terminam com ${money(Math.abs(soma))} ${soma >= 0 ? 'de sobra' : 'de falta'} no total.`,
    `<div class="cols">${colsHTML(F.map(m => ({i: m.i, v: m.saldo})), -1, kfmt, a => a.v < 0 ? 'n' : '')}</div>`, 'A previsão usa o que já está lançado: receitas e despesas fixas e parcelas. Gastos novos ainda não entram.', '', soma < 0);

  const base = [0, 1, 2].map(k => mm(i - k)).filter(m => m.despesas > 0), md = base.length ? base.reduce((s, m) => s + m.despesas, 0) / base.length : 0, res = metasList().find(m => /reserva|emerg/i.test(m.nome || ''));
  if (!md) add('shield-check', 'Você tem reserva de emergência?', 'info', '—', 'Lance suas despesas para calcular quanto seria uma boa reserva.');
  else if (res) { const cob = res.g / md; add('shield-check', 'Sua reserva cobre quantos meses?', cob >= 6 ? 'bom' : cob >= 3 ? 'aten' : 'alerta', cob.toLocaleString('pt-BR', {maximumFractionDigits: 1}) + (cob >= 1 && cob < 2 ? ' mês' : ' meses'), `Com ${money(res.g)} guardados em “${res.nome}”, você cobre esse tempo das suas despesas médias de ${money(md)} por mês.`, '', 'Referência comum: ter de 3 a 6 meses de despesas guardados num lugar seguro e fácil de sacar.', '<a class="lnk" href="#metas">Ver metas</a>'); }
  else add('shield-check', 'Você tem reserva de emergência?', 'info', `${money(md * 3)} a ${money(md * 6)}`, `É o tamanho de reserva sugerido para as suas despesas médias de ${money(md)} por mês: de 3 a 6 meses. Ela cobre imprevistos, como perda de renda ou um conserto.`, '', 'Crie uma meta com “reserva” no nome para acompanhar aqui quantos meses ela já cobre.', can() ? `<button class="btn" data-mkres="${Math.ceil(md * 6 / 100) * 100}">${ico('plus')}Criar meta de reserva</button>` : '');

  const Pp = carteira().filter(p => p.q > 0);
  if (!Pp.length) add('chart-line', 'Como estão seus investimentos?', 'info', '—', 'Você ainda não lançou investimentos. Na página Investimentos dá para registrar ações da B3 e criptomoedas, com preço médio e resultado.', '', '', '<a class="lnk" href="#investimentos">Ir para Investimentos</a>');
  else { const v = Pp.reduce((s, p) => s + (p.val ?? p.custo), 0), cp = Pp.filter(p => p.pr), rs = cp.reduce((s, p) => s + p.res, 0), bs = cp.reduce((s, p) => s + p.custo, 0), b3 = Pp.filter(p => p.cls !== 'cripto').reduce((s, p) => s + (p.val ?? p.custo), 0);
    add('chart-line', 'Como estão seus investimentos?', rs >= 0 ? 'bom' : 'aten', money(v), `${rs >= 0 ? 'Ganho' : 'Perda'} de ${money(Math.abs(rs))} (${pctf(bs ? rs / bs * 100 : 0)}) sobre o que você pagou.`, splitMini([['B3', b3, 'acc'], ['Cripto', v - b3, 'warn']]), '', '<a class="lnk" href="#investimentos">Ver carteira</a>'); }

  $('#ins').innerHTML = out.map(c => `<article class="in ${c.st}"><header><span class="ki${c.neg ? ' n' : ''}">${ico(c.ic)}</span><h3>${esc(c.title)}</h3><span class="tag ${ST[c.st][1]}">${ST[c.st][0]}</span></header><div class="iv">${esc(c.val)}</div><p>${esc(c.txt)}</p>${c.mini}${c.ref ? `<p class="ref">${esc(c.ref)}</p>` : ''}${c.act ? `<div>${c.act}</div>` : ''}</article>`).join('');
}

/* ---------- receitas, despesas, fixos e parcelamentos ---------- */
const emp = (n, t) => `<tr><td colspan="${n}" class="empty" data-l="">${t}</td></tr>`;
function rReceitas() {
  const i = S.mes, L = logOf(i).filter(e => e.t === 'r'), A = mm(i - 1), tot = r2(L.reduce((s, e) => s + e.v, 0)), FX = L.filter(e => e.fixo), fx = r2(FX.reduce((s, e) => s + e.v, 0));
  $('#rk').innerHTML = kp('circle-arrow-down', 'Receitas do mês', money(tot), delta(tot, A.receitas, i), 'pos') + kp('repeat', 'Fixas', money(fx), FX.length ? FX.map(e => e.desc).slice(0, 3).join(', ') : 'nenhuma receita fixa') + kp('sparkles', 'Extras', money(tot - fx), tot - fx > 0 ? '13º, PLR, restituição e outras' : 'nenhuma receita extra no mês');
  $('#rt').textContent = 'Receitas de ' + MES[i % 12];
  const q = S.rq.trim().toLowerCase(), V = L.filter(e => !q || `${e.desc} ${e.cat}`.toLowerCase().includes(q));
  $('#rtab tbody').innerHTML = V.length ? V.map(e => `<tr data-id="${esc(e.id)}"><td>${dmy(e.d)}</td><td><b>${esc(e.desc)}</b></td><td>${esc(e.cat)}</td><td>${e.fixo ? '<span class="tag">Fixa</span>' : '<span class="tag g">Extra</span>'}</td><td class="num pos"><b>+${money(e.v)}</b></td><td class="kc">${kebab([['data-ed', 'pencil', 'Editar'], ['data-rm', e.fixo ? 'calendar-x' : 'trash-2', e.fixo ? 'Pular mês' : 'Excluir', 1]])}</td></tr>`).join('') : emp(6, L.length ? 'Nada encontrado com essa busca.' : `Nenhuma receita em ${ml(i)}.`);
  $('#r6').innerHTML = colsHTML(Array.from({length: 6}, (_, k) => ({i: i - 5 + k, v: mm(i - 5 + k).receitas})), i);
}
const DSORT = [['venc:1', 'Vencimento mais próximo'], ['venc:-1', 'Vencimento mais distante'], ['val:-1', 'Maior valor'], ['val:1', 'Menor valor'], ['desc:1', 'Nome de A a Z'], ['desc:-1', 'Nome de Z a A']];
const DSD = {venc: 1, val: -1, desc: 1};
function rDespesas() {
  const i = S.mes, C = cards(), M = mm(i), t = hoje();
  const F = Object.keys(C).filter(k => M.fat[k] && (M.fat[k].total > 0 || fatInfo(k, i).paga)).map(k => { const fi = fatInfo(k, i), f = M.fat[k]; return {card: k, desc: 'Fatura ' + C[k].nome, venc: fi.venc, cat: 'Cartão de crédito', v: f.total, st: fi.st, paga: fi.paga, n: f.items.length, fech: fi.fech}; });
  const K = logOf(i).filter(e => e.t === 'd' && !C[e.pg]).map(e => ({e, desc: e.desc, venc: e.d, cat: e.cat, v: e.v}));
  const all = [...F, ...K], tot = r2(all.reduce((s, x) => s + x.v, 0)), tf = r2(F.reduce((s, x) => s + x.v, 0)), tk = r2(K.reduce((s, x) => s + x.v, 0));
  const falta = r2(F.filter(x => !x.paga).reduce((s, x) => s + x.v, 0) + K.filter(x => x.venc >= t).reduce((s, x) => s + x.v, 0));
  $('#dk').innerHTML = kp('circle-arrow-up', 'Saem em ' + MES[i % 12], money(tot), 'faturas e contas do mês', 'neg', true) + kp('credit-card', 'Faturas de cartão', money(tf), F.length ? `${F.length} ${F.length === 1 ? 'fatura' : 'faturas'}` : 'nenhuma fatura') + kp('wallet', 'Conta ou Pix', money(tk), `${K.length} ${K.length === 1 ? 'item' : 'itens'}`) + kp('calendar-clock', 'Falta pagar', money(falta), 'faturas não pagas e contas a vencer', falta > 0 ? 'neg' : 'pos');
  const sel = $('#dsort'); if (!sel.options.length) sel.innerHTML = optsHTML(DSORT, S.ds); sel.value = S.ds;
  const [sk, sd] = (DSD[S.ds.split(':')[0]] ? S.ds : 'venc:1').split(':'), dir = +sd;
  const key = {venc: x => x.venc, val: x => x.v, desc: x => x.desc.toLowerCase()}[sk];
  const q = S.dq.trim().toLowerCase(), V = all.filter(x => !q || `${x.desc} ${x.cat}`.toLowerCase().includes(q)).sort((a, b) => { const p = key(a), r = key(b), c = typeof p === 'string' ? p.localeCompare(r, 'pt-BR') : p - r; return c * dir || a.desc.localeCompare(b.desc, 'pt-BR'); });
  $('#dt').textContent = `Despesas de ${MES[i % 12]}` + (V.length !== all.length ? `: ${V.length} de ${all.length}, somando ${money(V.reduce((s, x) => s + x.v, 0))}` : '');
  const th = (k, l, num) => { const on = sk === k; return `<th class="so${num ? ' num' : ''}"${on ? ` aria-sort="${dir === 1 ? 'ascending' : 'descending'}"` : ''}><button type="button" data-s="${k}" title="Ordenar por ${l.toLowerCase()}">${esc(l)}<svg class="ic" aria-hidden="true"><use href="#i-${on ? (dir === 1 ? 'arrow-up' : 'arrow-down') : 'arrow-up-down'}"/></svg></button></th>`; };
  $('#dtab thead').innerHTML = `<tr>${th('venc', 'Vencimento')}${th('desc', 'Descrição')}<th>Categoria</th>${th('val', 'Valor', 1)}<th></th></tr>`;
  const tg = st => `<span class="tag ${st === 'Vencida' ? 'n' : st === 'Fechada' ? 'w' : st === 'Paga' ? '' : 'g'}">${st}</span>`;
  $('#dtab tbody').innerHTML = V.length ? V.map(x => x.card
    ? `<tr class="fc" data-card="${esc(x.card)}"><td>${dmy(x.venc)}</td><td><b>${esc(x.desc)}</b> ${tg(x.st)}<br><small class="mut">${x.n} ${x.n === 1 ? 'item' : 'itens'} · fecha em ${dmy(x.fech)}</small></td><td>${esc(x.cat)}</td><td class="num neg"><b>${money(x.v)}</b></td><td class="kc">${kebab([['data-go', 'credit-card', 'Ver fatura']])}</td></tr>`
    : `<tr data-id="${esc(x.e.id)}"><td>${dmy(x.venc)}</td><td><b>${esc(x.desc)}</b>${x.e.fixo ? ' <span class="tag g">fixa</span>' : ''}</td><td>${esc(x.cat)}</td><td class="num neg"><b>${money(x.v)}</b></td><td class="kc">${kebab([['data-ed', 'pencil', 'Editar'], ['data-rm', x.e.fixo ? 'calendar-x' : 'trash-2', x.e.fixo ? 'Pular mês' : 'Excluir', 1]])}</td></tr>`).join('') : emp(5, all.length ? 'Nada encontrado com essa busca.' : `Nenhuma despesa em ${ml(i)}.`);
}
function rFixos() {
  const i = S.mes, C = cards(), A = recs().filter(r => r.t === 'd' && r.cat === 'Assinaturas' && (!r.fim || mi(r.fim) >= i)).sort((a, b) => (a.dia || 0) - (b.dia || 0) || String(a.desc).localeCompare(String(b.desc), 'pt-BR'));
  const at = A.filter(r => occ(r, i)), ta = r2(at.reduce((s, r) => s + r.v, 0)), tc = r2(at.filter(r => C[r.pg]).reduce((s, r) => s + r.v, 0)), mx = at.slice().sort((a, b) => b.v - a.v)[0];
  $('#fk').innerHTML = kp('receipt', 'Por mês', money(ta), `${at.length} ${at.length === 1 ? 'assinatura' : 'assinaturas'} em ${mc(i)}`, 'neg') + kp('calendar-range', 'Por ano', money(r2(ta * 12)), 'se nada mudar') + kp('credit-card', 'No cartão', money(tc), `${money(r2(ta - tc))} na conta ou Pix`) + kp('trending-up', 'A mais cara', mx ? money(mx.v) : '—', mx ? mx.desc : 'nenhuma assinatura');
  const pgl = r => C[r.pg] ? esc(C[r.pg].nome) : 'Conta ou Pix';
  const per = r => `desde ${mcy(mi(r.ini))}${r.fim ? ` até ${mcy(mi(r.fim))}` : ''}${(r.skip || []).includes(ms(i)) ? ' · fora deste mês' : ''}${mi(r.ini) > i ? ' · ainda não começou' : ''}`;
  $('#fc tbody').innerHTML = A.length ? A.map(r => `<tr data-rid="${esc(r.id)}"><td><b>${esc(r.desc)}</b></td><td>${pgl(r)}</td><td>${r.dia}</td><td>${per(r)}</td><td class="num neg"><b>${money(r.v)}</b></td><td class="kc">${kebab([['data-fed', 'pencil', 'Editar'], ['data-fend', mi(r.ini) >= i ? 'trash-2' : 'calendar-x', mi(r.ini) >= i ? 'Excluir' : 'Cancelar assinatura', 1]])}</td></tr>`).join('') : emp(6, 'Nenhuma assinatura. Streaming, nuvem e aplicativos entram aqui.');
}
const COLC = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)'];
const PSORT = [['fim:1', 'Termina antes'], ['fim:-1', 'Termina depois'], ['falta:-1', 'Maior valor a pagar'], ['falta:1', 'Menor valor a pagar'], ['parc:-1', 'Maior parcela'], ['parc:1', 'Menor parcela'], ['total:-1', 'Maior valor total'], ['total:1', 'Menor valor total'], ['data:-1', 'Compra mais recente'], ['data:1', 'Compra mais antiga']];
const PSK = {fim: p => p.x.last, falta: p => p.x.falta, parc: p => p.pv, total: p => p.e.v, data: p => p.e.d};
const PSD = {fim: 1, falta: -1, parc: -1, total: -1, data: -1};
function sortP(L) {
  const [k, d] = (PSK[S.ps.split(':')[0]] ? S.ps : 'fim:1').split(':'), f = PSK[k], s = +d;
  return L.sort((a, b) => { const x = f(a), y = f(b), c = typeof x === 'string' ? x.localeCompare(y) : x - y; return c * s || a.x.last - b.x.last || a.e.desc.localeCompare(b.e.desc); });
}
function stackHTML(arr, sel, ks) {
  const mx = Math.max(1e-9, ...arr.map(a => a.v)), C = cards();
  return arr.map(a => `<div class="${a.i === sel ? 'on' : ''}"><b>${a.v ? esc(kfmt(a.v)) : ''}</b><span class="stk" style="height:${Math.max(2, a.v / mx * 70)}%" title="${esc(cap1(ml(a.i)) + ': ' + money(a.v) + ks.filter(k => a.p[k]).map(k => ' · ' + C[k].nome + ' ' + money(a.p[k])).join(''))}">${ks.map((k, n) => a.p[k] ? `<i style="flex-grow:${a.p[k]};background:${COLC[n % COLC.length]}"></i>` : '').join('')}</span><span>${mc(a.i)}</span></div>`).join('');
}
function rParcelas() {
  const i = S.mes, C = cards(), ks = Object.keys(C);
  if (S.pc && !C[S.pc]) S.pc = '';
  const ALL = parcList().map(e => { const x = parcInfo(e, i); return {e, x, pv: parc(e.v, x.n, Math.max(0, Math.min(x.k, x.n - 1)))}; });
  const comP = new Set(ALL.map(p => p.e.pg)), cor = k => SER(ks.indexOf(k));
  $('#pcc').hidden = ks.length < 2;
  $('#pcc').innerHTML = [['', 'Todos os cartões'], ...ks.map(k => [k, C[k].nome])].map(([k, l]) => `<button type="button" data-c="${esc(k)}" aria-pressed="${S.pc === k}">${k ? `<span class="sw" style="background:${cor(k)};display:inline-block;width:10px;height:10px;margin-inline-end:7px"></span>` : ''}${esc(l)}</button>`).join('');
  const P = S.pc ? ALL.filter(p => p.e.pg === S.pc) : ALL, at = P.filter(p => p.x.last >= i), onde = S.pc ? 'no cartão ' + C[S.pc].nome : 'somando todos os cartões';
  const falta = r2(at.reduce((s, p) => s + p.x.falta, 0)), mes = r2(P.reduce((s, p) => s + p.x.atual, 0)), fim = at.reduce((m, p) => Math.max(m, p.x.last), -1e9);
  $('#pk').innerHTML = kp('layers', 'Falta pagar', money(falta), `${S.pc ? 'no ' + C[S.pc].nome : 'em todos os cartões'}, a partir de ${mc(i)}`, 'neg', true) + kp('calendar-clock', 'Parcelas de ' + MES[i % 12], money(mes), onde) + kp('credit-card', 'Em andamento', String(at.length), at.length === 1 ? 'compra parcelada' : 'compras parceladas') + kp('circle-check', 'Livre das parcelas em', at.length ? cap1(mcy(fim + 1)) : '—', at.length ? 'se não fizer novas compras parceladas' : 'nenhuma parcela aberta');
  const sk = (S.pc ? [S.pc] : ks).filter(k => comP.has(k));
  rParcChart(P, sk, k => C[k].nome);
  for (const b of $$('#pchips button')) b.setAttribute('aria-pressed', b.dataset.f === S.pf);
  const sel = $('#psort'); if (!sel.options.length) sel.innerHTML = optsHTML(PSORT, S.ps); sel.value = S.ps;
  const [sk0, sd0] = S.ps.split(':');
  const th = (k, l, num) => { const on = sk0 === k; return `<th class="so${num ? ' num' : ''}"${on ? ` aria-sort="${sd0 === '1' ? 'ascending' : 'descending'}"` : ''}><button type="button" data-s="${k}" title="Ordenar por ${l.toLowerCase()}">${esc(l)}<svg class="ic" aria-hidden="true"><use href="#i-${on ? (sd0 === '1' ? 'arrow-up' : 'arrow-down') : 'arrow-up-down'}"/></svg></button></th>`; };
  const head = `<thead><tr><th>Compra</th>${th('data', 'Data da compra')}<th>Parcela no mês</th>${th('parc', 'Parcela', 1)}${th('total', 'Valor total', 1)}${th('falta', 'Falta pagar', 1)}${th('fim', 'Termina')}<th></th></tr></thead>`;
  const row = ({e, x, pv}) => {
    const st = x.k < x.p0 ? `começa em ${mcy(x.f0 + x.p0)}` : x.k >= x.n ? 'quitada' : `${x.k + 1} de ${x.n}`, pg = x.k < x.p0 ? 0 : Math.min(1, (x.k + 1) / x.n);
    return `<tr data-id="${esc(e.id)}"><td><b>${esc(e.desc)}</b><br><small class="mut">${esc(e.cat)}</small></td><td><button type="button" class="lnk dt" data-dt title="${e.est ? 'Data estimada. Clique para informar a data certa.' : 'Alterar a data da compra'}"><svg class="ic" aria-hidden="true"><use href="#i-calendar-range"/></svg>${dmy(e.d)}/${e.d.slice(2, 4)}</button>${e.est ? '<br><span class="tag w">estimada</span>' : ''}</td><td><div class="pp"><span>${st}</span><div class="prog"><i style="width:${pg * 100}%"></i></div></div></td><td class="num">${money(pv)}</td><td class="num">${money(e.v)}<br><small class="mut">em ${x.n}x</small></td><td class="num"><b>${money(x.falta)}</b><br><small class="mut">${x.rest} ${x.rest === 1 ? 'parcela' : 'parcelas'}</small></td><td>${cap1(mcy(x.last))}</td><td class="kc">${kebab([['data-ed', 'pencil', 'Editar'], ['data-rm', 'trash-2', 'Excluir', 1]])}</td></tr>`;
  };
  const keep = p => S.pf === 'todas' || (S.pf === 'ativas' ? p.x.last >= i : p.x.last < i), vazio = S.pf === 'ativas' ? 'Nenhuma compra parcelada em andamento neste cartão.' : S.pf === 'fim' ? 'Nenhuma compra quitada neste cartão.' : 'Nenhuma compra parcelada neste cartão.';
  const show = S.pc ? [S.pc] : ks.filter(k => comP.has(k));
  if (!show.length) { $('#pcards').innerHTML = `<div class="panel"><p class="mut">Nenhuma compra parcelada lançada ainda. Use “Nova compra parcelada” no topo. Se a compra já está em andamento, escolha “Já estou pagando”.</p></div>`; return; }
  $('#pcards').innerHTML = show.map(k => {
    const c = C[k], mine = P.filter(p => p.e.pg === k), ab = mine.filter(p => p.x.last >= i), V = sortP(mine.filter(keep));
    const fl = r2(ab.reduce((s, p) => s + p.x.falta, 0)), nesta = r2(mine.reduce((s, p) => s + p.x.atual, 0)), lv = ab.reduce((m, p) => Math.max(m, p.x.last), -1e9);
    return `<div class="panel" data-card="${esc(k)}"><div class="ph"><div class="pch"><span class="sw" style="background:${cor(k)}"></span><h2>Cartão ${esc(c.nome)}</h2></div><button type="button" class="btn" data-np="${esc(k)}"><svg class="ic" aria-hidden="true"><use href="#i-plus"/></svg>Compra parcelada</button></div>
<div class="pst"><div><small>Parcelas na fatura de ${MES[i % 12]}</small><b>${money(nesta)}</b></div><div><small>Falta pagar</small><b class="neg">${money(fl)}</b></div><div><small>Em andamento</small><b>${ab.length}</b></div><div><small>Livre das parcelas em</small><b>${ab.length ? cap1(mcy(lv + 1)) : '—'}</b></div></div>
<div class="tw"><table class="stack">${head}<tbody>${V.length ? V.map(row).join('') : emp(8, vazio)}</tbody></table></div></div>`;
  }).join('');
}

/* ---------- cartões, orçamento, metas ---------- */
/* lista de compras da fatura: resumo ou todas, com busca e páginas */
const FPAG = 10, FMAX = 8;
const fatRow = x => `<tr data-id="${esc(x.id)}"><td class="fdt">${dmy(x.d)}</td><td><div class="dsc"><span class="dt" title="${esc(x.desc)}">${esc(x.desc)}</span>${x.parc ? `<span class="tag">${x.parc}</span>` : ''}${x.fixo ? '<span class="tag g">fixo</span>' : ''}</div></td><td class="num"><b>${money(x.val)}</b></td><td class="kc">${kebab([['data-ed', 'pencil', 'Editar'], ['data-rm', x.fixo ? 'calendar-x' : 'trash-2', x.fixo ? 'Pular mês' : 'Excluir', 1]])}</td></tr>`;
const FHEAD = '<colgroup><col class="c1"><col><col class="c3"><col class="c4"></colgroup><thead><tr><th>Compra</th><th>Descrição</th><th class="num">Valor</th><th><span class="sr">Ações</span></th></tr></thead>';
const fatModo = (k, n) => n <= FMAX ? 'all' : (S.cfv[k] || 'res');
function fatListHTML(k, it) {
  const n = it.length; if (!n) return '<p class="empty">Nenhuma compra nesta fatura.</p>';
  const m = fatModo(k, n);
  const tools = n <= FMAX ? '' : `<div class="flt"><div class="seg2" role="group" aria-label="Como mostrar as compras"><button type="button" data-fv="res" aria-pressed="${m === 'res'}">Resumo</button><button type="button" data-fv="all" aria-pressed="${m === 'all'}">Todas as ${n}</button></div>${m === 'all' ? `<input type="search" data-fq value="${esc(S.cq[k] || '')}" placeholder="Buscar nesta fatura" aria-label="Buscar compras nesta fatura">` : ''}</div>`;
  return `<div class="fl">${tools}<div class="flb">${fatBody(k, it)}</div></div>`;
}
function fatBody(k, it) {
  const n = it.length, m = fatModo(k, n);
  if (m === 'res') {
    const g = [['Parcelas', it.filter(x => x.parc)], ['Compras à vista', it.filter(x => !x.parc && !x.fixo)], ['Fixos e assinaturas', it.filter(x => x.fixo)]].filter(([, a]) => a.length);
    const top = it.slice().sort((a, b) => b.val - a.val).slice(0, 5);
    return `<ul class="il fg">${g.map(([t, a]) => `<li><span>${t} <small class="mut">· ${a.length} ${a.length === 1 ? 'item' : 'itens'}</small></span><b>${money(r2(a.reduce((s, x) => s + x.val, 0)))}</b></li>`).join('')}</ul><p class="flh">As 5 maiores</p><table class="stack ftab">${FHEAD}<tbody>${top.map(fatRow).join('')}</tbody></table><button type="button" class="btn" data-fv="all" style="margin-top:10px">Ver todas as ${n} compras</button>`;
  }
  const q = normT(S.cq[k]), L = q ? it.filter(x => normT(`${x.desc} ${x.cat} ${x.parc || ''}`).includes(q)) : it, np = Math.max(1, Math.ceil(L.length / FPAG)), pg = Math.min(np - 1, Math.max(0, S.cpg[k] || 0)), V = n <= FMAX ? L : L.slice(pg * FPAG, pg * FPAG + FPAG);
  if (!L.length) return '<p class="empty">Nada encontrado nesta fatura.</p>';
  const tot = q ? `<p class="flh">${L.length} ${L.length === 1 ? 'compra' : 'compras'} somando ${money(r2(L.reduce((s, x) => s + x.val, 0)))}</p>` : '';
  const pager = n > FMAX && np > 1 ? `<nav class="pgr" aria-label="Páginas da fatura"><button type="button" class="ib" data-fp="${pg - 1}" ${pg === 0 ? 'disabled' : ''} aria-label="Página anterior">${ico('chevron-left')}</button>${Array.from({length: np}, (_, j) => `<button type="button" class="pgn" data-fp="${j}" aria-current="${j === pg}" aria-label="Página ${j + 1}">${j + 1}</button>`).join('')}<button type="button" class="ib" data-fp="${pg + 1}" ${pg >= np - 1 ? 'disabled' : ''} aria-label="Próxima página">${ico('chevron-right')}</button><span class="mut sm">${pg * FPAG + 1}–${Math.min(L.length, pg * FPAG + FPAG)} de ${L.length}</span></nav>` : '';
  return `${tot}<table class="stack ftab">${FHEAD}<tbody>${V.map(fatRow).join('')}</tbody></table>${pager}`;
}
function fatRefresh(k) {
  const art = $(`#cards article[data-k="${k}"]`); if (!art) return;
  const iv = +art.dataset.i, it = ((mm(iv).fat[k] || {}).items || []).slice().sort((a, b) => a.d.localeCompare(b.d)), b = art.querySelector('.flb'); if (b) b.innerHTML = fatBody(k, it);
}
function rCartoes() {
  setTimeout(rCartChart, 0);
  const el = $('#cards'), i = S.mes, C = cards(), M = mm(i), ks = Object.keys(C);
  $('#ck').innerHTML = kp('credit-card', 'Faturas de ' + MES[i % 12], money(M.faturas), ks.length ? `${ks.length} ${ks.length === 1 ? 'cartão' : 'cartões'}` : 'nenhum cartão', '', true) + ks.map(k => { const f = fatInfo(k, i), t = M.fat[k].total; return kp('receipt', C[k].nome, money(t), `${t > 0 || f.paga ? f.st.toLowerCase() : 'sem compras'} · vence ${dmy(f.venc)}`); }).join('');
  if (busy(el)) return;
  if (S.cvm !== i) { S.cv = {}; S.cvm = i; S.cpg = {}; S.cq = {}; }
  S.cfv = S.cfv || {}; S.cpg = S.cpg || {}; S.cq = S.cq || {};
  const fa = document.activeElement, fart = fa && el.contains(fa) && fa.closest('article[data-k]'), fsel = fart && fa.matches('.px button') ? '.px button[aria-pressed="true"]' : fart && fa.matches('.pxw > .ib') ? `.pxw > .ib[aria-label="${fa.getAttribute('aria-label')}"]` : fart && fa.matches('[data-paga]') ? '[data-paga]' : null;
  el.innerHTML = ks.map(k => {
    const c = C[k], off = Math.max(0, Math.min(11, (S.cv || {})[k] || 0)), iv = i + off, f = mm(iv).fat[k] || {items: [], total: 0}, fi = fatInfo(k, iv), prev = iv > dueOf(hoje(), c) && !fi.paga;
    const st = prev ? 'Prévia' : f.total > 0 || fi.paga ? fi.st : 'Sem compras', w0 = i + (off >= 6 ? 6 : 0), nx = Array.from({length: 6}, (_, j) => ({i: w0 + j, v: (mm(w0 + j).fat[k] || {}).total || 0})), mx = Math.max(1, ...nx.map(x => x.v)), u = c.limite > 0 ? limUsed(k) : 0, it = f.items.slice().sort((a, b) => a.d.localeCompare(b.d));
    const ano = j => Math.floor(j / 12) !== Math.floor(i / 12) ? ' de ' + Math.floor(j / 12) : '';
    return `<article class="cd" data-k="${esc(k)}" data-i="${iv}">
<div class="cdh">${cdiHTML(k, c)}<h3>${esc(c.nome)}</h3><span class="tag ${st === 'Vencida' ? 'n' : st === 'Fechada' ? 'w' : st === 'Paga' ? '' : 'g'}">${st}</span></div>
<div><div class="vv">${money(f.total)}</div><p class="mut">Fatura de ${MES[iv % 12]}${ano(iv)}: fecha em ${dmy(fi.fech)} e vence em ${dmy(fi.venc)}</p></div>
${(f.total > 0 || fi.paga) && !prev || off ? `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${(f.total > 0 || fi.paga) && !prev ? `<button class="btn${fi.paga ? '' : ' pri'}" data-paga>${ico(fi.paga ? 'x' : 'circle-check')}${fi.paga ? 'Desmarcar como paga' : 'Marcar como paga'}</button>` : ''}${off ? `<button class="btn" data-fm="0">${ico('chevron-left')}Voltar para ${MES[i % 12]}</button>` : ''}</div>` : ''}
${c.limite > 0 ? `<div><div class="prog ${u > c.limite ? 'o' : u / c.limite >= .8 ? 'w' : ''}"><i style="width:${Math.min(100, u / c.limite * 100)}%"></i></div><small class="mut">Limite usado ${money(u)} de ${money(c.limite)}, livre ${money(c.limite - u)}</small></div>` : ''}
<div><div class="pxw"><button type="button" class="ib" data-fm="${off - 1}"${off <= 0 ? ' disabled' : ''} aria-label="Fatura anterior">${ico('chevron-left')}</button><div class="px" role="group" aria-label="Faturas do ${esc(c.nome)}">${nx.map(x => `<button type="button" data-fm="${x.i - i}" class="${x.i === iv ? 'on' : ''}${x.i === i ? ' mn' : ''}" aria-pressed="${x.i === iv}" aria-label="Fatura de ${MES[x.i % 12]}${ano(x.i)}: ${money(x.v)}"><span>${x.v ? kfmt(x.v) : ''}</span><i style="height:${Math.round(x.v / mx * 52)}px"></i><span>${mc(x.i)}</span></button>`).join('')}</div><button type="button" class="ib" data-fm="${off + 1}"${off >= 11 ? ' disabled' : ''} aria-label="Próxima fatura">${ico('chevron-right')}</button></div><p class="cap" style="margin-top:6px">${off ? `Você está vendo a fatura de ${MES[iv % 12]}${ano(iv)}. ${prev ? 'É uma prévia, com as parcelas e os fixos já lançados.' : ''} O mês principal continua ${MES[i % 12]}.` : 'Toque num mês para ver a fatura dele sem sair de ' + MES[i % 12] + '.'}</p></div>
${fatListHTML(k, it)}
<details${S.open.has(k) ? ' open' : ''}><summary>Ajustar ${esc(c.nome)}</summary><div class="cc"><label class="f"><span>Nome</span><input data-c="nome" value="${esc(c.nome)}"></label><label class="f"><span>Limite (R$)</span><input data-c="limite" inputmode="decimal" value="${edv(c.limite)}" placeholder="opcional"></label><label class="f"><span>Fecha no dia</span><input data-c="fecha" inputmode="numeric" value="${c.fecha}"></label><label class="f"><span>Vence no dia</span><input data-c="vence" inputmode="numeric" value="${c.vence}"></label></div><p class="err" data-err></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-save>Salvar</button><button type="button" class="acb n" data-del>${ico('trash-2')}<span>Remover cartão</span></button></div></details>
</article>`; }).join('') || '<div class="panel"><p class="empty" style="padding:0">Nenhum cartão cadastrado.</p></div>';
  if (S.goCard) showCard();
  else if (fsel) { const n = el.querySelector(`article[data-k="${fart.dataset.k}"] ${fsel}`); if (n && !n.disabled) n.focus({preventScroll: true}); else { const p = el.querySelector(`article[data-k="${fart.dataset.k}"] .px button[aria-pressed="true"]`); if (p) p.focus({preventScroll: true}); } }
}
function rOrc() {
  const i = S.mes, M = mm(i), O = orcs(), el = $('#orc'), cs = Object.entries(O).sort((a, b) => (M.cat[b[0]] || 0) / b[1].v - (M.cat[a[0]] || 0) / a[1].v);
  const tl = cs.reduce((s, [, o]) => s + o.v, 0), tg = cs.reduce((s, [c]) => s + (M.cat[c] || 0), 0), est = cs.filter(([c, o]) => (M.cat[c] || 0) > o.v).length;
  $('#okp').innerHTML = kp('chart-pie', 'Limites somados', money(tl), cs.length ? `${cs.length} ${cs.length === 1 ? 'categoria' : 'categorias'} com limite` : 'nenhum limite definido') + kp('circle-arrow-up', 'Gasto nessas categorias', money(tg), tl ? `${pct0(tg / tl)} dos limites` : '—', tl && tg > tl ? 'neg' : '', true) + kp('triangle-alert', 'Passaram do limite', String(est), est ? (est === 1 ? 'categoria neste mês' : 'categorias neste mês') : 'nenhuma categoria', est ? 'neg' : '') + kp('wallet', 'Sobra prevista', money(M.saldo), `receitas menos despesas em ${mc(i)}`, M.saldo >= 0 ? 'pos' : 'neg');
  $('#ot').textContent = 'Limites de ' + MES[i % 12];
  if (busy(el)) return;
  const sem = Object.entries(M.cat).filter(([c, v]) => !O[c] && v > 0).sort((a, b) => b[1] - a[1]);
  el.innerHTML = (cs.map(([c, o]) => { const v = M.cat[c] || 0, p = v / o.v; return `<div class="r" data-c="${esc(c)}"><b>${esc(c)}</b><div><div class="prog ${p > 1 ? 'o' : p >= .8 ? 'w' : ''}"><i style="width:${Math.min(100, p * 100)}%"></i></div><small>${money(v)} de ${money(o.v)} · ${p > 1 ? `<span class="neg">passou ${money(v - o.v)}</span>` : `restam ${money(o.v - v)}`}</small></div><div class="ac">${kebab([['data-ed', 'pencil', 'Editar limite'], ['data-rm', 'trash-2', 'Remover limite', 1]])}</div></div>`; }).join('') || '<p class="empty" style="padding-top:0">Nenhum limite definido. Escolha abaixo uma categoria com gastos ou use o botão “Novo limite”.</p>')
    + (sem.length ? `<h3 style="margin:18px 0 4px">Sem limite em ${MES[i % 12]}</h3>` + sem.map(([c, v]) => `<div class="r" data-c="${esc(c)}"><span>${esc(c)}</span><span class="mut">${money(v)} gastos</span><div class="ac"><button type="button" class="acb p" data-def="${Math.ceil(v / 50) * 50}">${ico('target')}<span>Definir limite</span></button></div></div>`).join('') : '');
}
function rMetas() {
  const ML = metasList(), g = ML.reduce((s, m) => s + m.g, 0), alvo = ML.reduce((s, m) => s + m.alvo, 0), need = ML.reduce((s, m) => s + m.mensal, 0), Mh = mm(mOf(hoje()));
  $('#mk').innerHTML = kp('target', 'Guardado nas metas', money(g), ML.length ? `de ${money(alvo)} somando as metas` : 'nenhuma meta criada') + kp('calendar-range', 'Para cumprir os prazos', money(need), 'por mês, somando as metas') + kp('wallet', 'Sobra prevista neste mês', money(Mh.saldo), 'receitas menos despesas', Mh.saldo >= 0 ? 'pos' : 'neg');
  $('#metasl').innerHTML = ML.length ? ML.map(m => { const ap = Object.entries(m.ap || {}).filter(([, a]) => a).sort((a, b) => String(b[1].d).localeCompare(String(a[1].d))); return `<div class="meta" data-id="${esc(m.id)}"><div class="cdh"><span class="ki">${ico('target')}</span><h3>${esc(m.nome)}</h3><span class="tag ${m.falta <= 0 ? '' : 'g'}">${pct0(m.p)}</span></div><div class="v">${money(m.g)} <span class="mut" style="font-size:calc(16px*var(--fz));font-weight:500">de ${money(m.alvo)}</span></div><div class="prog"><i style="width:${m.p * 100}%"></i></div><p class="mut">${m.falta <= 0 ? '<b class="pos">Meta alcançada.</b>' : m.prazo ? `Faltam ${money(m.falta)} até ${mcy(mi(m.prazo))}: guarde ${money(m.mensal)} por mês.` : `Faltam ${money(m.falta)}.`}</p><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button class="btn pri" data-ap>Guardar ou retirar</button>${kebab([['data-ed', 'pencil', 'Editar meta'], ['data-rm', 'trash-2', 'Excluir meta', 1]])}</div>${ap.length ? `<details><summary>Movimentos (${ap.length})</summary><ul>${ap.map(([aid, a]) => `<li><span>${dmy(a.d)}/${String(a.d).slice(2, 4)} · <b class="${a.v < 0 ? 'neg' : 'pos'}">${a.v < 0 ? '−' : '+'}${money(Math.abs(a.v))}</b></span><button class="lnk n" data-aprm="${esc(aid)}">remover</button></li>`).join('')}</ul></details>` : ''}</div>`; }).join('') : `<div class="panel"><p class="mut">Crie uma meta, como reserva de emergência ou uma viagem, e registre quanto já guardou. O sistema mostra quanto guardar por mês para chegar no prazo.</p><div style="margin-top:14px"><button class="btn pri" data-newmeta${can() ? '' : ' disabled'}>${ico('plus')}Nova meta</button></div></div>`;
}

/* ---------- investimentos e cotações ---------- */
function rInv() {
  const all = carteira(), P = all.filter(p => p.q > 0).sort((a, b) => (b.val ?? b.custo) - (a.val ?? a.custo));
  const val = P.reduce((s, p) => s + (p.val ?? p.custo), 0), custo = P.reduce((s, p) => s + p.custo, 0), cp = P.filter(p => p.pr), res = cp.reduce((s, p) => s + p.res, 0), base = cp.reduce((s, p) => s + p.custo, 0), real = all.reduce((s, p) => s + p.real, 0);
  const dia = cp.filter(p => fin(p.pr.ch) != null).reduce((s, p) => s + p.val * p.pr.ch / (100 + p.pr.ch), 0), sem = P.filter(p => !p.pr).map(p => p.at);
  $('#ih').textContent = P.length ? `Sua carteira vale ${money(val)}` : 'Seus investimentos';
  $('#isub').textContent = P.length ? `${res >= 0 ? 'Ganho' : 'Perda'} de ${money(Math.abs(res))} (${pctf(base ? res / base * 100 : 0)}) sobre o que você pagou.${sem.length ? ` Sem cotação ainda: ${sem.join(', ')}.` : ''}` : 'Lance as compras de ações, FIIs e ETFs da B3 e de criptomoedas. Preço médio, resultado e peso de cada ativo são calculados sozinhos.';
  $('#ikpis').innerHTML = kp('wallet', 'Valor atual', money(val), 'pelas últimas cotações') + kp('landmark', 'Investido', money(custo), 'custo das posições abertas') + kp(res >= 0 ? 'trending-up' : 'trending-down', 'Resultado', money(res), pctf(base ? res / base * 100 : 0), res >= 0 ? 'pos' : 'neg', res < 0) + kp('calendar-clock', 'Hoje', money(dia), real ? `já realizado em vendas: ${money(real)}` : 'variação do dia', dia >= 0 ? 'pos' : 'neg', dia < 0);
  rQuotes();
  const by = {b3: 0, cripto: 0}; for (const p of P) by[p.cls === 'cripto' ? 'cripto' : 'b3'] += p.val ?? p.custo;
  const tt = by.b3 + by.cripto, seg = (v, c, l) => v ? `<div style="width:${v / tt * 100}%;background:var(--${c})">${v / tt > .14 ? l + ' ' + Math.round(v / tt * 100) + '%' : ''}</div>` : '';
  $('#allocp').hidden = !(tt > 0);
  $('#alloc').innerHTML = tt > 0 ? `<div class="al" role="img" aria-label="B3 ${Math.round(by.b3 / tt * 100)}%, cripto ${Math.round(by.cripto / tt * 100)}%">${seg(by.b3, 'acc', 'B3')}${seg(by.cripto, 'warn', 'Cripto')}</div><p class="alt"><span><b class="pos">B3</b> ${money(by.b3)}</span><span><b style="color:var(--warn)">Cripto</b> ${money(by.cripto)}</span></p>` : '';
  $('#ptab tbody').innerHTML = P.length ? P.map(p => { const q = p.pr, rp = p.res != null && p.custo ? p.res / p.custo * 100 : null; return `<tr data-at="${esc(p.at)}"><td><b>${esc(p.at)}</b> ${clsTag(p.cls)}</td><td class="num">${qtyf(p.q)}</td><td class="num">${pricef(p.pm)}</td><td class="num">${q ? pricef(q.p) : '—'}<br><button class="lnk" data-px>${esc(qlab(q))}</button></td><td class="num">${p.val != null ? money(p.val) : '—'}</td><td class="num ${p.res > 0 ? 'pos' : p.res < 0 ? 'neg' : ''}">${p.res != null ? money(p.res) + `<br><small>${pctf(rp)}</small>` : '—'}</td><td class="num ${q && q.ch > 0 ? 'pos' : q && q.ch < 0 ? 'neg' : ''}">${q && fin(q.ch) != null ? pctf(q.ch) : '—'}</td></tr>`; }).join('') : emp(7, 'Nenhuma posição ainda. Use “Compra” para lançar o que você já tem.');
  const PL = plans();
  $('#pltab tbody').innerHTML = PL.length ? PL.map(o => { const q = quote(o.at, o.cls), cur = q ? q.p : null, hit = cur != null && o.p > 0 && cur <= o.p; return `<tr data-id="${esc(o.id)}"><td><b>${esc(o.at)}</b> ${clsTag(o.cls)}${o.d ? `<br><small class="mut">para ${dmy(o.d)}</small>` : ''}</td><td class="num">${qtyf(o.q)}</td><td class="num">${o.p > 0 ? pricef(o.p) : '—'}</td><td class="num">${cur != null ? pricef(cur) : '—'}${hit ? '<br><span class="tag">no alvo</span>' : ''}</td><td class="num">${money(o.q * (cur ?? o.p ?? 0))}</td><td class="kc">${kebab([['data-ok', 'check', 'Comprei'], ['data-ed', 'pencil', 'Editar'], ['data-rm', 'trash-2', 'Excluir', 1]])}</td></tr>`; }).join('') : emp(6, 'Nenhuma compra planejada.');
  const H = Object.entries(S.ops).filter(([, o]) => o && o.st !== 'plan').map(([id, o]) => ({...o, id})).sort((a, b) => String(b.d).localeCompare(String(a.d)) || (b.c || 0) - (a.c || 0));
  $('#otab tbody').innerHTML = H.length ? H.map(o => `<tr data-id="${esc(o.id)}"><td>${dmy(o.d)}/${String(o.d).slice(2, 4)}</td><td><b>${esc(o.at)}</b></td><td>${o.tipo === 'v' ? 'Venda' : 'Compra'}</td><td class="num">${qtyf(o.q)}</td><td class="num">${pricef(o.p)}</td><td class="num">${money(o.q * o.p + (o.tipo === 'v' ? -1 : 1) * (o.tx || 0))}</td><td class="kc">${kebab([['data-ed', 'pencil', 'Editar'], ['data-rm', 'trash-2', 'Excluir', 1]])}</td></tr>`).join('') : emp(7, 'Nenhuma operação registrada.');
}
const CRIP = [['BTC', 'Bitcoin', '#f7931a'], ['ETH', 'Ethereum', '#627eea'], ['SOL', 'Solana', '#9945ff']];
function rCripto() {
  const L = S.live || {}, on = S.lv === 'on', P = {}; S.crPrev = S.crPrev || {};
  for (const x of carteira()) if (x.cls === 'cripto') P[x.at] = x;
  $('#crq').innerHTML = CRIP.map(([s, n, c]) => { const q = L[s], p = q && q.p, ch = q && q.ch, me = P[s] && P[s].q > 0 ? P[s] : null;
    return `<div class="crc" data-s="${s}"><div class="crt"><span class="cri" style="background:${c}" aria-hidden="true">${s[0]}</span><div>${n}<br><small>${s}</small></div></div><div class="crp">${p ? money(p) : '—'}</div><div class="crv ${Number.isFinite(ch) ? (ch >= 0 ? 'pos' : 'neg') : 'mut'}">${Number.isFinite(ch) ? pctf(ch) + ' em 24 horas' : on ? 'sem variação agora' : 'aguardando a cotação'}</div>${me ? `<div class="crm">Você tem ${me.q.toLocaleString('pt-BR', {maximumFractionDigits: 8})} ${s}${p ? ' = ' + money(me.q * p) : ''}</div>` : ''}</div>`; }).join('');
  for (const [s] of CRIP) { const p = L[s] && L[s].p, o = S.crPrev[s]; if (p && o && p !== o) { const el = $(`#crq .crc[data-s="${s}"]`); el.classList.add(p > o ? 'up' : 'dn'); setTimeout(() => el.classList.remove('up', 'dn'), 1400); } if (p) S.crPrev[s] = p; }
  $('#lonw').hidden = $('#lon').hidden;
}
const IDX = [['IBOV', 'Ibovespa', 'Principal índice da B3'], ['IFIX', 'IFIX', 'Fundos imobiliários da B3'], ['NASDAQ', 'Nasdaq', 'Bolsa de tecnologia dos EUA']];
const acomp = () => ((S.cfg && S.cfg.acomp) || []).filter(x => /^[A-Z]{4}\d{1,2}$/.test(x));
const hhmm = t => t ? new Date(t).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}) : '';
function rMercado() {
  const Q = S.cot || {};
  $('#idx').innerHTML = IDX.map(([k, n, d]) => { const q = Q[k], ok = q && q.p > 0; return `<div class="crc idc"><div class="crt"><div>${n}<br><small>${d}</small></div></div><div class="crp">${ok ? q.p.toLocaleString('pt-BR', {maximumFractionDigits: 0}) + ' pts' : '—'}</div><div class="crv ${ok && Number.isFinite(q.ch) ? (q.ch >= 0 ? 'pos' : 'neg') : 'mut'}">${ok ? (Number.isFinite(q.ch) ? pctf(q.ch) + ' no dia' : 'variação indisponível') : k === 'NASDAQ' && !S.web ? 'só no site, pela busca na web' : 'aguardando a busca'}</div>${ok ? `<div class="crm">${esc(q.quando || 'às ' + hhmm(q.t))}${q.src === 'brapi' ? ' · brapi' : q.src === 'web' ? ' · web' : ''}</div>` : ''}</div>`; }).join('');
  const W = acomp();
  $('#acl').innerHTML = W.length ? W.map(t => { const q = Q[t], ok = q && q.p > 0; return `<li data-t="${t}"><span class="tk">${t}</span><div><b>${ok ? money(q.p) : 'Sem cotação ainda'}</b><small class="${ok && Number.isFinite(q.ch) ? (q.ch >= 0 ? 'pos' : 'neg') : ''}">${ok ? (Number.isFinite(q.ch) ? pctf(q.ch) + ' no dia · ' : '') + 'atualizado às ' + hhmm(q.t) + (q.src === 'brapi' ? ' · brapi' : q.src === 'web' ? ' · web' : '') : 'Toque em Atualizar para buscar'}</small></div>${kebab([['data-rmw', 'x', 'Parar de acompanhar', 1]])}</li>`; }).join('') : '<li><div><small>Nenhuma ação ainda. Digite o código abaixo para começar.</small></div></li>';
  if ((S.web || bpOk()) && can() && !S.webBusy && !S.mktBusy && !S.mktAuto && view() === 'investimentos') { const t = (Q.IBOV && Q.IBOV.t) || 0; if (Date.now() - t > 60 * 6e4) { S.mktAuto = 1; setTimeout(() => mktQuotes(true), 400); } }
  bpNotice();
}
function rQuotes() {
  const L = S.lv, b = $('#lon');
  $('#ldot').classList.toggle('on', L === 'on');
  $('#lst').textContent = ({off: 'Cotação ao vivo de cripto indisponível nesta visualização.', idle: 'Cripto ao vivo pelo CoinGecko, atualizada a cada minuto.', wait: 'Conectando ao CoinGecko…', on: `Cripto ao vivo pelo CoinGecko, em reais, atualizado às ${when(S.liveAt).slice(6)}.`, nofx: 'O CoinGecko não trouxe a cotação do real agora. Tento de novo no próximo minuto.', fmt: 'O CoinGecko respondeu num formato que a página não entendeu.', 'e:server_not_connected': 'Conecte o CoinGecko nas configurações de conectores do Claude e toque em tentar de novo.', 'e:not_in_manifest': 'O CoinGecko não foi permitido nesta página.', 'e:approval_required': 'Falta permitir o CoinGecko nesta página.', 'e:needs_reauth': 'Reconecte o CoinGecko nas configurações de conectores do Claude.', 'e:blocked_by_policy': 'O CoinGecko não está disponível para esta página.', 'e:selection_required': 'Escolha qual conector CoinGecko usar quando o Claude perguntar.', 'e:server_unavailable': 'O CoinGecko não respondeu. Mantendo o último preço.', 'e:tool_error': 'O CoinGecko recusou a consulta.', 'e:held_export': 'Conectores não funcionam nesta visualização da página.'})[L] || 'Não foi possível falar com o CoinGecko agora.';
  b.hidden = !mcp || ['on', 'wait', 'off', 'e:blocked_by_policy', 'e:held_export'].includes(L);
  b.textContent = L === 'idle' ? 'Ligar cotações ao vivo' : L === 'e:approval_required' || L === 'e:not_in_manifest' ? 'Permitir' : 'Tentar de novo';
  const Qc = S.cot || {}, tw = Object.values(Qc).filter(q => q && q.src === 'web').reduce((m, q) => Math.max(m, q.t || 0), 0), tb = Object.values(Qc).filter(q => q && q.src === 'brapi').reduce((m, q) => Math.max(m, q.t || 0), 0);
  const st = S.bp && S.bp.st, pb = st === 'busy' ? 'Buscando os dados da B3 na brapi…' : tb ? `Dados da B3 pela brapi, buscados em ${when(tb)}.` : bpOk() ? 'Os dados da B3 vêm da brapi. Toque em Atualizar para buscar.' : '';
  const pw = S.webBusy ? 'Buscando na web. Pode levar até um minuto…' : S.web && tw ? `Nasdaq pela busca na web, em ${when(tw)}, com atraso de pelo menos 15 minutos.` : S.web ? 'A Nasdaq vem da busca na web, com atraso de pelo menos 15 minutos.' : '';
  $('#wst').innerHTML = ([pb, pw].filter(Boolean).length ? [pb, pw].filter(Boolean) : ['A busca de cotações não está disponível aqui. Nas posições, use “informar preço” para digitar a cotação.']).map(x => `<span>${esc(x)}</span>`).join(' ');
  $('#wq').hidden = !(S.web || bpOk()) || S.webBusy || S.mktBusy || !can();
  $('#wstop').hidden = !S.webBusy;
  rCripto(); rMercado();
  $('#srcs').innerHTML = S.srcs.length ? 'Fontes: ' + S.srcs.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(String(s.title || s.url).slice(0, 60))}</a>`).join('') : '';
}
const FX = ['brz', 'brla-digital-brla'];
const cgIds = () => { const s = new Set(['BTC', 'ETH', 'SOL']); for (const o of Object.values(S.ops)) if (o && o.cls === 'cripto' && CGID[o.at]) s.add(o.at); return [...[...s].sort().map(x => CGID[x]), ...FX]; };
function cgInput(sch) {
  const ids = cgIds(), p = sch && sch.properties;
  if (!p) return {ids};
  const ks = Object.keys(p), pick = (...n) => n.find(x => ks.includes(x)), o = {}, ik = pick('ids', 'coin_ids', 'coinIds', 'coins'), cur = pick('vs_currency', 'vsCurrency', 'currency');
  if (ik) o[ik] = (p[ik] || {}).type === 'string' ? ids.join(',') : ids;
  if (cur) o[cur] = 'brl';
  return o;
}
function cgParse(res) {
  const raw = {}, cands = [], out = {};
  if (res && res.structuredContent) cands.push(res.structuredContent);
  if (res && res.payload != null && typeof res.payload === 'object') cands.push(res.payload);
  for (const b of (res && res.content) || []) if (b && b.type === 'text') { const j = loose(b.text); if (j) cands.push(j); }
  const visit = (x, dp) => {
    if (!x || typeof x !== 'object' || dp > 6) return;
    if (Array.isArray(x)) { for (const y of x) visit(y, dp + 1); return; }
    const id = x.id || x.coin_id, pr = fin(x.currentPrice ?? x.current_price ?? x.price);
    if (id && pr > 0) { raw[id] = {p: pr, ch: fin(x.priceChangePercentage24h ?? x.price_change_percentage_24h ?? x.price_change_percentage_24h_in_currency)}; return; }
    for (const k in x) visit(x[k], dp + 1);
  };
  for (const c of cands) visit(c, 0);
  const fx = FX.map(i => raw[i]).filter(Boolean);
  if (!fx.length) return {out, ok: Object.keys(raw).length > 0, fx: false};
  const k = fx.reduce((s, x) => s + x.p, 0) / fx.length, fc = fx.filter(x => x.ch != null), kch = fc.length ? fc.reduce((s, x) => s + x.ch, 0) / fc.length : 0;
  for (const [sym, id] of Object.entries(CGID)) { const r = raw[id]; if (r) out[sym] = {p: r.p / k, ch: r.ch == null ? null : ((1 + r.ch / 100) / (1 + kch / 100) - 1) * 100}; }
  return {out, ok: true, fx: true};
}
const cgApply = (res, at) => { const r = cgParse(res); if (Object.keys(r.out).length) { S.live = r.out; S.liveAt = at; S.lv = 'on'; } else S.lv = r.ok && !r.fx ? 'nofx' : 'fmt'; };
const CUT = ['needs_reauth', 'server_not_connected', 'blocked_by_policy', 'approval_required', 'not_in_manifest', 'selection_required', 'server_not_found', 'held_export', 'not_granted', 'capability_disabled', 'capability_removed'];
function liveWatch(input) {
  if (!mcp) return;
  if (unw) unw();
  S.lv = 'wait';
  unw = mcp.watchTool(CG, CGT, input, ev => {
    if (ev.type === 'data') cgApply(ev.result, (ev.result.cache && ev.result.cache.storedAt) || Date.now());
    else { const c = (ev.error && ev.error.code) || 'upstream_error'; if (CUT.includes(c)) { S.live = {}; S.liveAt = 0; } S.lv = 'e:' + c; }
    draw();
  }, {refetchInterval: 60000, cache: {staleTime: 30000, gcTime: 900000}});
}
const savedSchema = () => { const v = load('cgs'); if (!v) return undefined; if (v === '-') return null; try { return JSON.parse(v); } catch { return null; } };
function liveRe() { const s = savedSchema(); if (mcp && s !== undefined) liveWatch(cgInput(s)); }
async function liveEnable() {
  if (!mcp) return;
  S.lv = 'wait'; draw();
  let sch = null, res = null, err = null;
  const desc = async () => { try { return (await mcp.describeTool(CG, CGT)).inputSchema || null; } catch { return null; } };
  try { const pm = await window.claude.use('permissions'); if (pm && pm.request) await pm.request(['mcp:' + CG]); } catch {}
  sch = await desc();
  try { res = await mcp.callTool(CG, CGT, cgInput(sch)); } catch (e) { err = e; }
  if (err && err.code === 'tool_error' && !sch && (sch = await desc())) { err = null; try { res = await mcp.callTool(CG, CGT, cgInput(sch)); } catch (e) { err = e; } }
  if (err) { S.lv = 'e:' + (err.code || 'upstream_error'); draw(); return; }
  if (!sch) sch = await desc();
  store('cgs', sch ? JSON.stringify(sch) : '-');
  liveWatch(cgInput(sch));
  cgApply(res, Date.now());
  draw();
}
/* busca na web (Claude): Nasdaq sempre; B3 só quando a brapi não está disponível */
async function webQuotes(auto, alvoIn) {
  if (!smp || S.webBusy) return null;
  const A = alvoIn || {idx: ['IBOV', 'IFIX', 'NASDAQ'], b3: b3Lista(), cr: S.lv === 'on' ? [] : criptoLista()};
  if (!A.idx.length && !A.b3.length && !A.cr.length) return null;
  const NOME = {IBOV: 'IBOV (Ibovespa)', IFIX: 'IFIX (índice de fundos imobiliários da B3)', NASDAQ: 'NASDAQ (Nasdaq Composite)'};
  const prompt = ['Pesquise na web os valores mais recentes abaixo e responda somente com um objeto JSON.', A.idx.length ? `Índices, em pontos: ${A.idx.map(k => NOME[k] || k).join(', ')}.` : '', A.b3.length ? `Ações, FIIs e ETFs da bolsa brasileira B3, preço em reais: ${A.b3.join(', ')}.` : '', A.cr.length ? `Criptomoedas, preço em reais (BRL): ${A.cr.join(', ')}.` : '', 'Formato: {"CODIGO": {"preco": número, "variacao_dia_pct": número ou null, "data_hora": "texto curto", "fonte": "https://..."}}. Use ponto como separador decimal. Se não achar um valor, deixe o código de fora.'].filter(Boolean).join('\n');
  const alvo = [...A.idx, ...A.b3, ...A.cr];
  S.wctl = new AbortController(); S.webBusy = true; draw();
  try {
    const r = await smp(prompt, {webSearch: true, cache: false, signal: S.wctl.signal}), j = loose(r.text) || {}, upd = {}, miss = [];
    for (const s of alvo) { const q = j[s], p = q ? (typeof q.preco === 'number' ? q.preco : num(q.preco)) : NaN; if (p > 0) upd[s] = {p, ch: fin(typeof q.variacao_dia_pct === 'number' ? q.variacao_dia_pct : numq(q.variacao_dia_pct)), t: Date.now(), quando: String(q.data_hora || '').slice(0, 40), src: 'web', url: /^https:\/\//.test(String(q.fonte || '')) ? String(q.fonte).slice(0, 300) : ''}; else miss.push(s); }
    if (Object.keys(upd).length) await merge(R.cot(), upd);
    S.srcs = (r.sources || []).filter(s => s && /^https:\/\/[^\s"'<>]+$/.test(s.url || '')).slice(0, 6);
    return {n: Object.keys(upd).length, miss};
  } catch (e) {
    const c = e && e.code;
    if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(c)) { S.web = false; if (!auto) toast('A busca na web não está disponível nesta página.'); }
    else if (c === 'rate_limited') { if (!auto) toast('Limite de uso do Claude atingido. Tente mais tarde ou informe o preço à mão.'); }
    else if (c === 'session_expired') toast('Sua sessão expirou. Entre de novo no Claude.');
    else if (c !== 'cancelled' && !auto) toast(e && e.msg ? e.msg : c === 'quota_exceeded' || c === 'offline' ? failMsg(e) : 'Não deu para buscar na web agora. Tente de novo em instantes.');
    return null;
  } finally { S.webBusy = false; S.wctl = null; draw(); }
}

/* ---------- brapi: Ibovespa, IFIX e ações, FIIs e ETFs da B3 ---------- */
const BP = 'Brapi', BPT = 'get_stock_quote', BPIDX = {'^BVSP': 'IBOV', IBOV: 'IBOV', IFIX: 'IFIX', 'IFIX.SA': 'IFIX'};
const LOCALBP = () => !window.claude && !!(window.__LOCAL && window.__LOCAL.brapi);
const SRVBP = () => !!(window.__SRV && window.__SRV.b3);
const bpOk = () => window.__SRV ? SRVBP() : LOCALBP() || !!mcp;
const b3Lista = () => { const P = carteira().filter(p => p.q > 0), PL = plans(); return [...new Set([...P, ...PL].filter(x => x.cls !== 'cripto').map(x => String(x.at || '').toUpperCase()).concat(acomp()))].filter(x => /^[A-Z0-9]{4,6}$/.test(x)).slice(0, 30); };
const criptoLista = () => { const P = carteira().filter(p => p.q > 0), PL = plans(); return [...new Set([...P, ...PL].filter(x => x.cls === 'cripto').map(x => x.at))]; };
function bpInput(sch, syms) {
  const p = sch && sch.properties, ks = p ? Object.keys(p) : [], k = ['symbols', 'tickers', 'symbol', 'ticker'].find(x => ks.includes(x)) || 'symbols';
  return {[k]: p && p[k] && p[k].type === 'array' ? syms : syms.join(',')};
}
function bpParse(res) {
  const out = {}, cands = [];
  if (res && res.structuredContent) cands.push(res.structuredContent);
  if (res && res.payload != null && typeof res.payload === 'object') cands.push(res.payload);
  for (const b of (res && res.content) || []) if (b && b.type === 'text') { const j = loose(b.text); if (j) cands.push(j); }
  const put = (sym, d) => { const p = fin(d.regularMarketPrice); if (!(p > 0)) return; sym = String(sym).toUpperCase(); const t = Date.parse(d.regularMarketTime || ''); out[BPIDX[sym] || sym] = {p, ch: fin(d.regularMarketChangePercent), t: Number.isFinite(t) ? t : null}; };
  const visit = (x, dp) => {
    if (!x || typeof x !== 'object' || dp > 7) return;
    if (Array.isArray(x)) { for (const y of x) visit(y, dp + 1); return; }
    const sym = x.requestedSymbol || x.symbol;
    if (sym && x.data && typeof x.data === 'object' && x.data.regularMarketPrice != null) { put(sym, x.data); return; }
    if (sym && x.regularMarketPrice != null) { put(sym, x); return; }
    for (const k in x) visit(x[k], dp + 1);
  };
  for (const c of cands) visit(c, 0);
  return out;
}
let bpSch;
async function bpCall(syms) {
  if (SRVBP()) return window.__SRV.brapi(syms);
  if (LOCALBP()) return window.__LOCAL.brapi(syms, load('bpt') || '');
  const desc = async () => { try { return (await mcp.describeTool(BP, BPT)).inputSchema || null; } catch { return null; } };
  if (bpSch === undefined) { const v = load('bps'); bpSch = v ? loose(v) : null; }
  if (!bpSch) bpSch = await desc();
  let res;
  try { res = await mcp.callTool(BP, BPT, bpInput(bpSch, syms), {cache: false}); }
  catch (e) {
    if (e && e.code === 'tool_error' && !bpSch) { const s = await desc(); if (!s) throw e; bpSch = s; res = await mcp.callTool(BP, BPT, bpInput(s, syms), {cache: false}); }
    else throw e;
  }
  if (!bpSch) bpSch = await desc();
  if (bpSch) store('bps', JSON.stringify(bpSch));
  return res;
}
function bpKind(e) {
  const c = (e && e.code) || 'upstream_error'; let t = String((e && e.message) || '') + ' ' + ((e && e.status) || '');
  try { t += ' ' + JSON.stringify((e && e.result) || '').slice(0, 2000); } catch {}
  if (c === 'rede') return 'rede';
  if (['server_not_connected', 'server_not_found', 'selection_required'].includes(c)) return 'conectar';
  if (c === 'needs_reauth') return 'reauth';
  if (['approval_required', 'not_in_manifest', 'consent_required'].includes(c)) return 'permitir';
  if (['blocked_by_policy', 'held_export', 'not_granted', 'capability_disabled', 'capability_removed', 'self_only'].includes(c)) return 'bloq';
  if (SRVBP() && /SERVER_NOT_CONFIGURED|AUTH_(REQUIRED|EXPIRED|INVALID)|\b401\b/i.test(t)) return 'srv';
  if (/AUTH_(REQUIRED|EXPIRED|INVALID)|\b401\b|token/i.test(t)) return LOCALBP() ? 'token' : 'reauth';
  if (/FEATURE_NOT_AVAILABLE|PLAN_LIMIT|\b403\b|plano|plan\b/i.test(t)) return 'plano';
  if (/RATE_LIMITED|\b429\b|limite de requisi/i.test(t)) return 'limite';
  if (/NO_DATA|\b404\b/i.test(t)) return 'semdados';
  return 'tempo';
}
async function bpRun(syms) {
  try { return bpParse(await bpCall(syms)); }
  catch (e) {
    if (syms.length < 2 || bpKind(e) !== 'plano') throw e;
    const out = Object.assign({}, bpParse(await bpCall([syms[0]])));
    for (const s of syms.slice(1, 15)) { try { Object.assign(out, bpParse(await bpCall([s]))); } catch (x) { if (['limite', 'conectar', 'reauth', 'permitir', 'bloq', 'token'].includes(bpKind(x))) break; } }
    return out;
  }
}
const quandoBR = t => t ? when(t) : '';
async function mktQuotes(auto) {
  if (S.mktBusy || S.webBusy || !can()) return;
  S.mktBusy = true; S.mktAuto = 1;
  const b3 = b3Lista(), syms = ['^BVSP', 'IFIX', ...b3];
  let got = {};
  const usar = bpOk() && (!auto || SRVBP() || LOCALBP() || load('bpok') === '1');
  try {
    if (usar) {
      S.bp = {st: 'busy'}; draw();
      try {
        got = await bpRun(syms);
        S.bp = Object.keys(got).length ? {st: 'ok', at: Date.now()} : {st: 'semdados'};
        if (!LOCALBP() && Object.keys(got).length) store('bpok', '1');
      } catch (e) {
        if (e && e.retryable && !auto) { await new Promise(r => setTimeout(r, Math.min(8000, (e.retryAfterMs || 1500) + Math.random() * 1000))); try { got = await bpRun(syms); S.bp = Object.keys(got).length ? {st: 'ok', at: Date.now()} : {st: 'semdados'}; } catch (x) { S.bp = {st: bpKind(x)}; } }
        else S.bp = {st: bpKind(e)};
      }
      const upd = {}, agora = Date.now();
      for (const [k, q] of Object.entries(got)) upd[k] = {p: q.p, ch: q.ch, t: agora, quando: quandoBR(q.t), src: 'brapi', url: ''};
      if (Object.keys(upd).length) { try { await merge(R.cot(), upd); } catch (x) { toast(failMsg(x)); } }
    } else S.bp = {st: bpOk() ? 'novo' : 'off'};
  } finally { S.mktBusy = false; draw(); }
  const ok = S.bp.st === 'ok';
  const idx = ['NASDAQ'].concat(ok ? [] : ['IBOV', 'IFIX'].filter(k => !got[k]));
  const r = S.web ? await webQuotes(auto, {idx, b3: ok ? [] : b3.filter(k => !got[k]), cr: S.lv === 'on' ? [] : criptoLista()}) : null;
  if (auto) return;
  const nb = Object.keys(got).length, nw = r ? r.n : 0;
  if (ok) toast(nw ? 'Dados da B3 pela brapi e Nasdaq pela web atualizados.' : 'Dados da B3 atualizados pela brapi.');
  else if (nw) toast('Atualizado pela busca na web. Veja o aviso da brapi no quadro Mercado hoje.');
  else if (!nb) toast('Não encontrei os valores agora. Veja o aviso no quadro Mercado hoje.');
}
function dBrapiToken() {
  form({title: 'Token da brapi', note: 'Sem token, a brapi só libera algumas ações de teste, como PETR4, VALE3, ITUB4 e MGLU3. Crie um token grátis em brapi.dev, na área Chaves de API, e cole aqui. Ele fica salvo só neste navegador.', fields: [{k: 'tok', l: 'Token', t: 'password', v: load('bpt') || '', ac: 'off'}], save: 'Salvar',
    onSave: o => { const t = String(o.tok || '').trim(); store('bpt', t || null); S.bp = {st: 'novo'}; draw(); toast(t ? 'Token salvo. Toque em Atualizar.' : 'Token removido.'); }});
}
const BPMSG = {
  srv: ['As cotações da B3 não estão configuradas no servidor. Avise o administrador do sistema.', ''],
  conectar: ['Para trazer o Ibovespa, o IFIX e as ações pela brapi, conecte o Brapi nos conectores do Claude e depois toque em Atualizar.', 'link'],
  reauth: ['A conta da brapi precisa ser conectada de novo. Abra as configurações do Claude, em Conectores, e entre de novo no Brapi.', ''],
  permitir: ['Esta página precisa da sua permissão para usar o Brapi.', 'permitir'],
  bloq: ['O Brapi não está disponível para esta página.', ''],
  plano: ['O seu plano da brapi não cobre esta consulta. Veja os planos em brapi.dev.', ''],
  limite: ['O limite de consultas da brapi foi atingido. Tente de novo mais tarde.', ''],
  semdados: ['A brapi não trouxe cotação para esses códigos. Confira se estão certos.', ''],
  tempo: ['A brapi não respondeu agora. Tente de novo em instantes.', ''],
  token: ['A brapi pediu um token. Sem ele, só algumas ações de teste funcionam.', 'token'],
  rede: ['Não foi possível falar com a brapi. Verifique a internet e tente de novo.', ''],
  novo: ['', '']
};
function bpNotice() {
  const el = $('#bpn'); if (!el) return;
  const st = S.bp && S.bp.st, m = BPMSG[st], loc = LOCALBP();
  const act = m && m[1] === 'link' ? '<a class="lnk" href="https://claude.ai/directory/brapi" target="_blank" rel="noopener">Abrir o Brapi nos conectores</a>' : m && m[1] === 'permitir' ? '<button type="button" class="btn" data-bp="permitir">Permitir</button>' : m && m[1] === 'token' ? '<button type="button" class="btn" data-bp="token">Colocar token</button>' : '';
  const txt = m && m[0] ? `<p><span>${esc(m[0])}</span>${S.web && st !== 'tempo' ? ' <span>Enquanto isso, a página busca esses valores na web.</span>' : ''}</p>` : '';
  const tok = loc && (!m || m[1] !== 'token') ? `<button type="button" class="lnk" data-bp="token">${load('bpt') ? 'Trocar o token da brapi' : 'Colocar token da brapi'}</button>` : '';
  el.innerHTML = txt || act || tok ? `${txt}<div class="bt" style="margin:6px 0 0;justify-content:flex-start">${act}${tok}</div>` : '';
  el.hidden = !el.innerHTML;
}

/* ---------- janelas de edição ---------- */
const dlg = $('#dlg');
const openDlg = () => { try { dlg.showModal(); } catch { dlg.setAttribute('open', ''); } };
const optsHTML = (o, v) => o.map(([a, b]) => `<option value="${esc(a)}"${String(v) === String(a) ? ' selected' : ''}>${esc(b)}</option>`).join('');
function form(c) {
  const F = c.fields, last = {};
  const fh = f => {
    const id = 'f_' + f.k, v = f.v ?? '';
    if (f.t === 'check') return `<div class="f" data-k="${f.k}"><label class="ck"><input type="checkbox" name="${f.k}"${v ? ' checked' : ''}>${esc(f.l)}</label>${f.h ? `<span class="hint">${esc(f.h)}</span>` : ''}</div>`;
    let inp;
    if (f.t === 'seg') inp = `<div class="seg" role="radiogroup" aria-label="${esc(f.l)}">${f.o.map(([a, b]) => `<label><input type="radio" name="${f.k}" value="${esc(a)}"${String(v) === String(a) ? ' checked' : ''}>${esc(b)}</label>`).join('')}</div>`;
    else if (f.t === 'select') inp = `<select id="${id}" name="${f.k}">${f.o ? optsHTML(f.o, v) : ''}</select>`;
    else inp = `<input id="${id}" name="${f.k}" type="${f.t === 'date' ? 'date' : f.t === 'password' ? 'password' : 'text'}"${['money', 'qty', 'pct'].includes(f.t) ? ' inputmode="decimal"' : f.t === 'int' ? ' inputmode="numeric"' : ''} value="${esc(v)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''} autocomplete="${f.t === 'password' ? (f.k === 'atual' ? 'current-password' : 'new-password') : 'off'}"${f.up ? ' autocapitalize="characters"' : ''}${f.max && f.t === 'text' ? ` maxlength="${f.max}"` : ''}>`;
    if (f.t === 'password') inp = `<div class="pw">${inp.replace('<input ', '<input autocapitalize="none" autocorrect="off" spellcheck="false" ')}<button type="button" class="pwv" aria-label="Mostrar senha" aria-pressed="false" title="Mostrar senha">${ico('eye')}</button></div>`;
    return `<div class="f" data-k="${f.k}">${f.t === 'seg' ? `<span class="lb">${esc(f.l)}</span>` : `<label for="${id}">${esc(f.l)}</label>`}${inp}${f.h || f.hf ? `<span class="hint" aria-live="polite">${esc(f.h || '')}</span>` : ''}</div>`;
  };
  const lists = Object.entries(c.lists || {}).map(([k, a]) => `<datalist id="${k}">${a.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`).join('');
  dlg.innerHTML = `<form id="df" novalidate><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(21px*var(--fz))">${esc(c.title)}</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>${c.note ? `<p class="mut" style="margin-top:6px;font-size:calc(15px*var(--fz))">${esc(c.note)}</p>` : ''}${F.map(fh).join('')}${lists}<p class="err" id="derr" role="alert"></p><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:flex-end;margin-top:8px">${(c.extra || []).map((x, n) => `<button type="button" class="lnk n" data-x="${n}" style="margin-inline-end:auto">${esc(x.l)}</button>`).join('')}<button type="button" class="btn" id="dno">Cancelar</button><button class="btn pri" id="dok">${esc(c.save || 'Salvar')}</button></div></form>`;
  const fm = $('#df'), er = $('#derr');
  const vals = () => { const o = {}; for (const f of F) o[f.k] = f.t === 'seg' ? ((fm.querySelector(`input[name="${f.k}"]:checked`) || {}).value || '') : f.t === 'check' ? fm.elements[f.k].checked : fm.elements[f.k].value; return o; };
  const sync = () => {
    const o = vals();
    for (const f of F) {
      const w = fm.querySelector(`.f[data-k="${f.k}"]`);
      if (f.optf) { const op = f.optf(o), sig = JSON.stringify(op); if (sig !== last[f.k]) { const el = fm.elements[f.k], cur = el.value, keep = op.some(x => x[0] === cur) ? cur : last[f.k] === undefined ? f.v : f.vf ? f.vf(o) : ''; el.innerHTML = optsHTML(op, keep); if (!op.some(x => x[0] === keep) && op.length) el.value = op[0][0]; last[f.k] = sig; o[f.k] = el.value; } }
      if (f.when) w.hidden = !f.when(o);
      if (f.lf) w.querySelector('label').textContent = f.lf(o);
      if (f.hf) { const h = w.querySelector('.hint'), t = f.hf(o) || f.h || ''; h.textContent = t; h.hidden = !t; }
      if (f.listf) fm.elements[f.k].setAttribute('list', f.listf(o));
    }
    if (c.chg) c.chg(o, fm);
  };
  fm.addEventListener('input', sync); fm.addEventListener('change', sync); sync();
  $('#dno').onclick = () => dlg.close(); $('#dx').onclick = () => dlg.close();
  (c.extra || []).forEach((x, n) => { fm.querySelector(`[data-x="${n}"]`).onclick = () => { dlg.close(); x.fn(); }; });
  fm.onsubmit = async ev => {
    ev.preventDefault(); er.textContent = '';
    const o = vals(), out = {};
    for (const f of F) {
      if (f.when && !f.when(o)) { if (f.keep) out[f.k] = o[f.k]; continue; }
      const raw = typeof o[f.k] === 'string' && f.t !== 'password' ? o[f.k].trim() : o[f.k], rq = f.req || (f.reqf && f.reqf(o)), lab = (f.lf ? f.lf(o) : f.l).replace(/\s*\(.*\)$/, '').toLowerCase();
      let x = raw;
      if (['money', 'qty', 'pct', 'int'].includes(f.t)) x = raw === '' ? null : f.t === 'money' ? num(raw) : f.t === 'int' ? (/^\d+$/.test(raw) ? +raw : NaN) : numq(raw);
      const bad = m => { er.textContent = m; const el = fm.elements[f.k]; if (el && el.focus) el.focus(); };
      if (rq && (x === '' || x == null)) return bad(`Preencha: ${lab}.`);
      if (typeof x === 'number' && !Number.isFinite(x)) return bad(`Confira o número em: ${lab}.`);
      if (x != null && (f.t === 'money' || f.t === 'qty') && !(x > 0) && rq) return bad(`O valor em ${lab} precisa ser maior que zero.`);
      if (x != null && f.t === 'int' && (x < f.min || x > f.max)) return bad(`Em ${lab}, use um número de ${f.min} a ${f.max}.`);
      out[f.k] = x;
    }
    const b = $('#dok'); b.disabled = true;
    const t0 = Date.now();
    try { await c.onSave(out); dlg.close(); const q = out.desc || out.nome || out.at || ''; histLbl(t0, c.hl ? c.hl(out) : c.title + (q ? ': ' + q : ''), true); } catch (e) { er.textContent = failMsg(e); } finally { b.disabled = false; }
  };
  openDlg();
  setTimeout(() => { const el = fm.querySelector('.f:not([hidden]) input:not([type=radio]):not([type=checkbox]),.f:not([hidden]) select'); if (el) el.focus(); }, 30);
}
let tt = 0;
function toast(m, undo) {
  const t = $('#toast'); clearTimeout(tt);
  const g = HIST[HIST.length - 1], meu = g && Date.now() - g.t < 4000 ? g : null;
  if (meu && !histMute) { histLbl(meu.at, m); if (undo) { const u0 = undo; undo = () => HIST[HIST.length - 1] === meu ? histUndo(1, true) : u0(); } }
  t.innerHTML = `<span>${esc(m)}</span>${undo ? '<button type="button">Desfazer</button>' : ''}`; t.hidden = false;
  if (undo) t.querySelector('button').onclick = async () => { t.hidden = true; try { await undo(); } catch (e) { toast(failMsg(e)); } };
  tt = setTimeout(() => { t.hidden = true; }, undo ? 8000 : 4500);
}

const NEWC = '__nova__';
const catOpts = t => [...cats(t).map(x => [x, x]), [NEWC, '+ Nova categoria…']];
const catFields = (v, def, only) => [{k: 'cat', l: 'Categoria', t: 'select', v, optf: o => catOpts(only || o.t), vf: o => load('cat.' + (only || o.t)) || def(only || o.t)}, {k: 'catn', l: 'Nome da nova categoria', max: 40, ph: 'Ex.: Restituição do IR, Pets', when: o => o.cat === NEWC, reqf: o => o.cat === NEWC}];
const defCat = t => t === 'r' ? 'Salário' : 'Dia a dia';
async function finalCat(t, o) { if (o.cat !== NEWC) return o.cat; const n = String(o.catn).replace(/\s+/g, ' ').trim(); if (!cats(t).includes(n)) await merge(R.cfg(), {cats: {[t]: [...custom(t), n]}}); return n; }
const pgOpts = () => [['conta', 'Conta, Pix ou dinheiro'], ...Object.entries(cards()).map(([k, c]) => [k, 'Cartão ' + c.nome])];
const firstCard = () => Object.keys(cards())[0] || 'conta';
const segT = v => ({k: 't', l: 'Tipo', t: 'seg', o: [['d', 'Despesa'], ['r', 'Receita']], v});

async function putEntry(x, oldM) {
  const m = x.d.slice(0, 7);
  await merge(R.col('lanc').doc(m), {m, items: {[x.id]: {t: x.t, desc: x.desc, v: x.v, d: x.d, cat: x.cat, pg: x.pg, n: x.n || 1, p0: x.p0 || null, est: x.est || null, c: x.c || Date.now()}}});
  if (oldM && oldM !== m) await merge(R.col('lanc').doc(oldM), {items: {[x.id]: null}});
}
async function rmEntry(e) { try { await merge(R.col('lanc').doc(e.m), {items: {[e.id]: null}}); toast(`“${e.desc}” excluído.`, () => putEntry(e)); } catch (x) { toast(failMsg(x)); } }
async function skipMonth(r, m) { const prev = [...(r.skip || [])], ref = R.col('rec').doc(r.id); try { await merge(ref, {skip: [...prev, m]}); toast(`“${r.desc}” fica fora de ${ml(mi(m))}.`, () => merge(ref, {skip: prev})); } catch (x) { toast(failMsg(x)); } }
async function endRec(r) {
  const i = S.mes, ref = R.col('rec').doc(r.id), body = {...r}; delete body.id;
  try {
    if (mi(r.ini) >= i) { await del(ref); toast(`“${r.desc}” removido.`, () => put(ref, body)); }
    else { const old = r.fim || null; await merge(ref, {fim: ms(i - 1)}); toast(`“${r.desc}” encerrado a partir de ${ml(i)}.`, () => merge(ref, {fim: old})); }
  } catch (x) { toast(failMsg(x)); }
}
async function saveCards(ch) { if (!(S.cfg && S.cfg.cards && Object.keys(S.cfg.cards).length)) return merge(R.cfg(), {onb: true, cards: {...cards(), ...ch}}); return merge(R.cfg(), {cards: ch}); }
async function rmOp(o) { const body = {...o}; delete body.id; try { await del(R.col('ops').doc(o.id)); toast(`Operação de ${o.at} excluída.`, () => put(R.col('ops').doc(o.id), body)); } catch (x) { toast(failMsg(x)); } }

/* compra parcelada: o que a data escolhida significa nas faturas */
const isDia = d => /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(Date.parse(d));
function hintData(d, pg, n) {
  const c = cards()[pg]; n = n | 0;
  if (!c || n < 2 || !isDia(d)) return '';
  const f = dueOf(d, c), k = S.mes - f + 1, fat = 'Na fatura de ' + MES[S.mes % 12];
  return (k < 1 ? `A 1ª parcela vem na fatura de ${mcy(f)}.` : k > n ? `Com essa data, ela terminou de ser paga na fatura de ${mcy(f + n - 1)}.` : `${fat}: parcela ${k} de ${n}.`) + ` Última parcela em ${mcy(f + n - 1)}.`;
}
/* mantém o mês em que a compra entrou no controle quando a data, o cartão ou as parcelas mudam */
function novoP0(e, d, pg, n) {
  const C = cards(), c1 = C[pg], c0 = C[e.pg], p = e.p0 | 0;
  if (!c1 || n < 2 || p <= 1 || !c0) return null;
  const T = dueOf(e.d, c0) + p - 1, f = dueOf(d, c1), k = T - f + 1;
  if (k > n) throw {msg: `Com essa data, a última parcela venceria em ${mcy(f + n - 1)}, antes de ${ml(T)}, mês em que a compra entrou no controle. Confira a data e o número de parcelas.`};
  return k > 1 ? k : null;
}
function dData(e) {
  const c = cards()[e.pg], n = e.n | 0; if (!c) return dLanc(e);
  form({title: 'Data da compra', note: `${e.desc} · Cartão ${c.nome} · ${n} parcelas.${e.est ? ' A data que está aqui foi estimada pela parcela da fatura. Informe a data real para as parcelas ficarem certas.' : ''}`,
    fields: [{k: 'd', l: 'Data da compra', t: 'date', v: e.d, req: 1, hf: o => hintData(o.d, e.pg, n)}],
    onSave: async o => {
      if (!isDia(o.d)) throw {msg: 'Confira a data da compra.'};
      if (o.d === e.d && !e.est) return;
      const p0 = novoP0(e, o.d, e.pg, n), old = {...e};
      await putEntry({...e, d: o.d, p0, est: null}, e.m);
      toast(`Data de “${e.desc}” atualizada. ${hintData(o.d, e.pg, n)}`, () => putEntry(old, o.d.slice(0, 7)));
    }});
}
function dLanc(e, tipo, pre = {}) {
  const ed = !!e, t0 = ed ? e.t : tipo || 'd', C = cards(), nm = MES[S.mes % 12], pg0 = ed ? (C[e.pg] ? e.pg : 'conta') : pre.pg && C[pre.pg] ? pre.pg : pre.cartao || pre.parc ? firstCard() : C[load('pg')] ? load('pg') : 'conta';
  const parcf = o => o.t === 'd' && o.pg !== 'conta' && !o.fixo, andf = o => !ed && parcf(o) && +o.n > 1 && o.st === 'and', multi = o => parcf(o) && +o.n > 1;
  /* compra no cartão é sempre despesa: sem a escolha entre receita e despesa */
  const soCartao = !!(pre.parc || pre.cartao || (ed && e.t === 'd' && C[e.pg] && !e.fixo));
  form({
    title: ed ? 'Editar lançamento' : pre.parc ? 'Nova compra parcelada' : pre.cartao ? 'Nova compra no cartão' : t0 === 'r' ? 'Nova receita' : 'Nova despesa',
    fields: [soCartao ? {...segT('d'), when: () => false, keep: 1} : segT(t0),
      {k: 'desc', l: 'Descrição', v: ed ? e.desc : '', req: 1, ph: t0 === 'r' ? 'Ex.: salário, PLR, restituição' : 'Ex.: mercado, farmácia, tênis'},
      {k: 'pg', l: 'Pagamento', t: 'select', o: pgOpts(), v: pg0, when: o => o.t === 'd'},
      {k: 'n', l: 'Número de parcelas', t: 'int', v: ed ? e.n || 1 : pre.parc ? 2 : 1, min: 1, max: 48, req: 1, when: parcf, h: 'Compra à vista: deixe 1.'},
      ...(ed ? [] : [{k: 'st', l: 'Situação da compra', t: 'seg', o: [['nova', 'Compra nova'], ['and', 'Já estou pagando']], v: pre.parc ? 'and' : 'nova', when: o => parcf(o) && +o.n > 1},
        {k: 'modo', l: 'Como você quer informar', t: 'seg', o: [['data', 'Pela data da compra'], ['parc', 'Pela parcela atual']], v: 'data', when: andf},
        {k: 'pk', l: `Em que parcela ela está na fatura de ${nm}`, t: 'int', v: '', min: 1, max: 48, req: 1, when: o => andf(o) && o.modo === 'parc', h: 'Ex.: se a fatura mostra “8/10”, informe 8. A data da compra fica estimada e você pode corrigir depois.'}]),
      {k: 'v', l: 'Valor (R$)', t: 'money', v: ed ? edv(e.v) : '', req: 1, lf: o => andf(o) ? 'Valor de cada parcela (R$)' : multi(o) ? 'Valor total da compra (R$)' : 'Valor (R$)',
        hf: o => { const v = num(o.v), n = +o.n | 0; if (!multi(o) || !(v > 0) || n < 2) return ''; return andf(o) ? `Valor total da compra: ${money(r2(v * n))}.` : `São ${n} parcelas de ${money(parc(v, n, 1))}.`; }},
      {k: 'd', l: 'Data', t: 'date', v: ed ? e.d : S.mes === mOf(hoje()) ? hoje() : dayIn(S.mes, 1), req: 1, when: o => !andf(o) || o.modo === 'data', lf: o => multi(o) ? 'Data da compra' : 'Data', hf: o => multi(o) ? hintData(o.d, o.pg, o.n) : ''},
      ...catFields(ed ? e.cat : load('cat.' + t0) || defCat(t0), defCat),
      ...(ed ? [] : [{k: 'fixo', l: 'Repetir todo mês', t: 'check', v: false, h: 'Para salário, aluguel, assinaturas e outras contas fixas.'}])],
    extra: ed ? [{l: 'Excluir', fn: () => rmEntry(e)}] : [],
    onSave: async o => {
      const pg = o.t === 'r' ? 'conta' : o.pg, n = pg !== 'conta' && !o.fixo ? o.n || 1 : 1, and = !ed && n > 1 && o.st === 'and', porData = and && o.modo !== 'parc';
      if (o.d != null && !isDia(o.d)) throw {msg: 'Confira a data.'};
      if (and && !porData && o.pk > n) throw {msg: `A parcela atual não pode passar de ${n}.`};
      let pd = null;
      if (porData) { const f = dueOf(o.d, cards()[pg]); pd = S.mes - f + 1; if (pd > n) throw {msg: `Com essa data, a última parcela venceu na fatura de ${mcy(f + n - 1)}. Confira a data e o número de parcelas.`}; }
      const ep0 = ed ? novoP0(e, o.d, pg, n) : null;
      const cat = await finalCat(o.t, o);
      store('cat.' + o.t, cat); if (o.t === 'd') store('pg', pg);
      if (o.fixo) { await put(R.col('rec').doc(nid()), {t: o.t, desc: o.desc, v: r2(o.v), cat, pg, dia: +o.d.slice(8, 10), ini: o.d.slice(0, 7), fim: null, skip: [], c: Date.now()}); toast(`“${o.desc}” entra todo mês a partir de ${ml(mOf(o.d))}.`); return; }
      if (porData) {
        const novo = pd <= 1;
        await putEntry({id: nid(), t: 'd', desc: o.desc, v: r2(o.v * n), d: o.d, cat, pg, n, p0: novo ? null : pd, est: null, c: Date.now()});
        toast(novo ? `“${o.desc}” lançada: ${n} parcelas de ${money(o.v)}, a partir da fatura de ${mcy(dueOf(o.d, cards()[pg]))}.` : `“${o.desc}” lançada: parcelas ${pd} a ${n}, de ${money(o.v)} cada.`); return;
      }
      if (and) {
        const c = cards()[pg], first = S.mes - (o.pk - 1); let d = null;
        for (let j = first - 2; j <= first && !d; j++) for (let day = 1; day <= 28; day++) { const x = dayIn(j, day); if (dueOf(x, c) === first) { d = x; break; } }
        if (!d) throw {msg: 'Não consegui encaixar essa compra nas faturas. Confira os dias de fechamento e vencimento do cartão.'};
        await putEntry({id: nid(), t: 'd', desc: o.desc, v: r2(o.v * n), d, cat, pg, n, p0: o.pk, est: 1, c: Date.now()});
        toast(`“${o.desc}” lançada: parcelas ${o.pk} a ${n}, de ${money(o.v)} cada.`); return;
      }
      await putEntry({id: ed ? e.id : nid(), t: o.t, desc: o.desc, v: r2(o.v), d: o.d, cat, pg, n, p0: ep0, est: ed && o.d === e.d ? e.est : null, c: ed ? e.c : Date.now()}, ed ? e.m : null);
      if (!ed && mOf(o.d) !== S.mes) toast(`Lançado em ${ml(mOf(o.d))}.`);
    }
  });
}
function dFixo(r, kind, mes) {
  const ed = !!r, i = mes != null ? mes : S.mes, split = ed && mi(r.ini) < i, t0 = ed ? r.t : kind === 'r' ? 'r' : 'd', cur = ed ? (occ(r, i) || r) : null;
  const pg0 = ed ? (cards()[cur.pg] ? cur.pg : 'conta') : kind === 'c' || kind === 'a' ? firstCard() : 'conta', ass = ed ? r.cat === 'Assinaturas' : kind === 'a';
  const nome = ed ? (ass ? 'Editar assinatura' : r.t === 'r' ? 'Editar receita fixa' : 'Editar despesa fixa') : t0 === 'r' ? 'Nova receita fixa' : kind === 'a' ? 'Nova assinatura' : kind === 'c' ? 'Novo fixo no cartão' : 'Nova despesa fixa';
  form({
    title: nome, note: ed ? `Você está mexendo em ${ml(i)}.` : '', hl: o => `${nome}: ${o.desc}` + (ed ? o.esc === 'mes' ? ` (só ${MES[i % 12]})` : ` (de ${MES[i % 12]} em diante)` : ''),
    fields: [
      ...(ed ? [{k: 'esc', l: 'Onde vale a mudança', t: 'seg', o: [['mes', `Só em ${ml(i)}`], ['diante', `De ${ml(i)} em diante`]], v: 'mes', hf: o => o.esc === 'mes' ? 'Os outros meses ficam como estão.' : split ? `${cap1(ml(i))} e os meses seguintes mudam. Os anteriores ficam como estavam.` : 'Todos os meses mudam.'}] : []),
      segT(t0),
      {k: 'desc', l: 'Descrição', v: ed ? cur.desc : '', req: 1, ph: 'Ex.: aluguel, Spotify, salário'},
      {k: 'v', l: ed ? 'Valor (R$)' : 'Valor por mês (R$)', t: 'money', v: ed ? edv(cur.v) : '', req: 1},
      ...catFields(ed ? cur.cat : t0 === 'r' ? 'Salário' : kind === 'a' ? 'Assinaturas' : 'Moradia', t => t === 'r' ? 'Salário' : kind === 'a' ? 'Assinaturas' : 'Moradia'),
      {k: 'pg', l: 'Pagamento', t: 'select', o: pgOpts(), v: pg0, when: o => o.t === 'd'},
      {k: 'dia', l: 'Dia do mês', t: 'int', v: ed ? ((r.ov && r.ov[ms(i)] && r.ov[ms(i)].dia) || r.dia || 1) : 5, min: 1, max: 31, req: 1},
      ...(ed ? [] : [{k: 'ini', l: 'A partir de', t: 'select', o: Array.from({length: 25}, (_, k) => [ms(i - 12 + k), cap1(ml(i - 12 + k))]), v: ms(i)}])],
    extra: ed ? [{l: split ? 'Encerrar' : 'Excluir', fn: () => endRec(r)}] : [],
    onSave: async o => {
      const body = {t: o.t, desc: o.desc, v: r2(o.v), cat: await finalCat(o.t, o), pg: o.t === 'r' ? 'conta' : o.pg, dia: o.dia};
      if (!ed) return put(R.col('rec').doc(nid()), {...body, ini: o.ini, fim: null, skip: [], c: Date.now()});
      const ref = R.col('rec').doc(r.id), k = ms(i);
      if (o.esc === 'mes') {
        if (body.t !== r.t) throw {msg: `Para trocar entre receita e despesa, escolha “De ${ml(i)} em diante”.`};
        const ov = {}; for (const f of ['desc', 'v', 'cat', 'pg', 'dia']) if (body[f] !== r[f]) ov[f] = body[f];
        const old = (r.ov && r.ov[k]) || null; if (JSON.stringify(old || {}) === JSON.stringify(ov)) return;
        return merge(ref, {ov: {[k]: Object.keys(ov).length ? ov : null}});
      }
      if (!split) { if (Object.keys(body).every(f => body[f] === r[f]) && !(r.ov && r.ov[k])) return; return merge(ref, {...body, ov: {[k]: null}}); }
      const ovF = Object.fromEntries(Object.entries(r.ov || {}).filter(([m, x]) => x && mi(m) > i));
      await merge(ref, {fim: ms(i - 1)});
      await put(R.col('rec').doc(nid()), {...body, ini: k, fim: r.fim || null, skip: (r.skip || []).filter(s => mi(s) >= i), ov: ovF, c: Date.now()});
    }
  });
}
function dCard(k) {
  const C = cards(), ed = !!(k && C[k]), c = ed ? C[k] : null, b0 = ed ? (bancoDe(k, c) || ['outro'])[0] : 'nubank';
  let prev = b0;
  form({title: ed ? `Editar ${c.nome}` : 'Novo cartão', fields: [
    {k: 'banco', l: 'Banco', t: 'select', o: BANCOS.map(b => [b[0], b[1]]), v: b0},
    {k: 'nome', l: 'Nome do cartão', v: ed ? c.nome : bankName(b0), req: 1, h: 'É assim que ele aparece no controle.'},
    {k: 'fecha', l: 'Fecha no dia', t: 'int', v: ed ? c.fecha : 3, min: 1, max: 31, req: 1},
    {k: 'vence', l: 'Vence no dia', t: 'int', v: ed ? c.vence : 10, min: 1, max: 31, req: 1, h: 'Os dois dias aparecem na fatura ou no app do banco.'},
    {k: 'limite', l: 'Limite (R$)', t: 'money', v: ed && c.limite ? edv(c.limite) : '', h: 'Opcional.'}],
    chg: (o, fm) => { if (o.banco === prev) return; const n = fm.elements.nome; if (!n.value.trim() || n.value.trim() === bankName(prev)) n.value = o.banco === 'outro' ? '' : bankName(o.banco); prev = o.banco; },
    onSave: o => { const nk = ed ? k : novaChave(o.banco, new Set(Object.keys(C))); return saveCards({[nk]: {...(c || {}), nome: o.nome, banco: o.banco, fecha: o.fecha, vence: o.vence, limite: r2(o.limite || 0), ord: ed ? c.ord : Object.keys(C).length + 1}}); }});
}
function dOrc(c, o, sug) {
  form({title: c && o ? `Limite de ${c}` : 'Novo limite', fields: [...catFields(c || 'Dia a dia', () => 'Dia a dia', 'd'), {k: 'v', l: 'Limite por mês (R$)', t: 'money', v: o ? edv(o.v) : sug ? edv(sug) : '', req: 1}],
    onSave: async x => { const cat = await finalCat('d', x), cur = orcs(), k = cur[cat] ? cur[cat].k : o && c === cat ? o.k : 'o' + nid(), ch = {[k]: {c: cat, v: r2(x.v)}}; if (o && c !== cat) ch[o.k] = null; return merge(R.cfg(), {orc: ch}); }});
}
function dMeta(id, m, pre = {}) {
  const ed = !!id, now = mOf(hoje()), op = [['', 'Sem prazo'], ...Array.from({length: 61}, (_, k) => [ms(now + k), cap1(ml(now + k))])];
  if (ed && m.prazo && mi(m.prazo) < now) op.splice(1, 0, [m.prazo, cap1(ml(mi(m.prazo)))]);
  form({title: ed ? 'Editar meta' : 'Nova meta', fields: [{k: 'nome', l: 'Nome da meta', v: ed ? m.nome : pre.nome || '', req: 1, ph: 'Ex.: reserva de emergência, viagem'}, {k: 'alvo', l: 'Quanto quer juntar (R$)', t: 'money', v: ed ? edv(m.alvo) : pre.alvo ? edv(pre.alvo) : '', req: 1}, {k: 'prazo', l: 'Prazo', t: 'select', o: op, v: ed ? m.prazo || '' : ms(now + 11)}, ...(ed ? [] : [{k: 'ja', l: 'Já guardado (R$)', t: 'money', h: 'Opcional.'}])],
    onSave: async o => { if (ed) return merge(R.col('metas').doc(id), {nome: o.nome, alvo: r2(o.alvo), prazo: o.prazo || null}); await put(R.col('metas').doc(nid()), {nome: o.nome, alvo: r2(o.alvo), prazo: o.prazo || null, ap: o.ja > 0 ? {[nid()]: {v: r2(o.ja), d: hoje()}} : {}, c: Date.now()}); }});
}
function dAporte(id, m) {
  form({title: m.nome, note: 'Registre quanto você guardou ou tirou desta meta.', fields: [{k: 'tp', l: 'Movimento', t: 'seg', o: [['+', 'Guardar'], ['-', 'Retirar']], v: '+'}, {k: 'v', l: 'Valor (R$)', t: 'money', req: 1}, {k: 'd', l: 'Data', t: 'date', v: hoje(), req: 1}],
    onSave: o => merge(R.col('metas').doc(id), {ap: {[nid()]: {v: r2(o.tp === '-' ? -o.v : o.v), d: o.d}}})});
}
function dOp(o, pre = {}) {
  const ed = !!o && !pre.confirm, b = {...(o || {}), ...pre}, st0 = b.st || 'ok', tk = new Set(B3SUG);
  for (const x of Object.values(S.ops)) if (x && x.at && x.cls !== 'cripto') tk.add(x.at);
  form({
    title: pre.confirm ? `Confirmar compra de ${o.at}` : ed ? 'Editar operação' : st0 === 'plan' ? 'Nova compra planejada' : b.tipo === 'v' ? 'Registrar venda' : 'Registrar compra', lists: {dlb: [...tk], dlc: Object.keys(CGID)},
    fields: [...(pre.confirm ? [] : [{k: 'st', l: 'Situação', t: 'seg', o: [['ok', 'Já fiz'], ['plan', 'Planejada']], v: st0}]),
      {k: 'tipo', l: 'Operação', t: 'seg', o: [['c', 'Compra'], ['v', 'Venda']], v: b.tipo || 'c', when: x => (x.st || 'ok') === 'ok'},
      {k: 'cls', l: 'Mercado', t: 'seg', o: [['b3', 'Bolsa B3'], ['cripto', 'Cripto']], v: b.cls || 'b3'},
      {k: 'at', l: 'Ativo', v: b.at || '', req: 1, up: 1, listf: x => x.cls === 'cripto' ? 'dlc' : 'dlb', lf: x => x.cls === 'cripto' ? 'Ativo (ex.: BTC, ETH, SOL)' : 'Código (ex.: PETR4, BOVA11, HGLG11)'},
      {k: 'q', l: 'Quantidade', t: 'qty', v: b.q ? edq(b.q) : '', req: 1},
      {k: 'p', l: 'Preço por unidade (R$)', t: 'money', v: b.p ? edq(b.p) : '', req: 1, lf: x => x.st === 'plan' ? 'Preço-alvo por unidade (R$)' : 'Preço por unidade (R$)'},
      {k: 'tx', l: 'Taxas e corretagem (R$)', t: 'money', v: b.tx ? edv(b.tx) : '', when: x => (x.st || 'ok') === 'ok', h: 'Opcional. Entram no preço médio.'},
      {k: 'd', l: 'Data', t: 'date', v: b.d || (st0 === 'plan' ? '' : hoje()), lf: x => x.st === 'plan' ? 'Data prevista (opcional)' : 'Data', reqf: x => (x.st || 'ok') === 'ok'}],
    extra: ed ? [{l: 'Excluir', fn: () => rmOp(o)}] : [],
    onSave: async x => {
      const st = pre.confirm ? 'ok' : x.st, at = String(x.at).toUpperCase().replace(/\s/g, ''), tipo = st === 'plan' ? 'c' : x.tipo;
      if (!/^[A-Z0-9]{2,12}$/.test(at)) throw {msg: 'Use só letras e números no código do ativo, como PETR4 ou BTC.'};
      if (tipo === 'v') { const p = carteira(o && o.id).find(y => y.at === at), tem = p ? p.q : 0; if (x.q > tem + 1e-9) throw {msg: tem ? `Você tem só ${qtyf(tem)} de ${at}.` : `Não há compras de ${at} para vender.`}; }
      await put(R.col('ops').doc(o && o.id ? o.id : nid()), {st, tipo, cls: x.cls, at, q: x.q, p: x.p, tx: st === 'ok' ? r2(x.tx || 0) : 0, d: x.d || null, c: (o && o.c) || Date.now()});
      if (x.cls === 'cripto' && CGID[at] && S.lv === 'on') liveRe();
    }
  });
}
function dPreco(at) {
  const q = S.cot && S.cot[at], p0 = (carteira().find(p => p.at === at) || {}).pr;
  form({title: `Cotação de ${at}`, note: 'Informe o preço atual. Ele fica salvo até a próxima atualização.', fields: [{k: 'p', l: 'Preço por unidade (R$)', t: 'money', v: q && q.p ? edq(q.p) : p0 ? edq(p0.p) : '', req: 1}, {k: 'ch', l: 'Variação no dia (%)', t: 'pct', v: q && fin(q.ch) != null ? edq(q.ch) : '', h: 'Opcional. Use sinal de menos para queda, como -1,5.'}],
    onSave: o => merge(R.cot(), {[at]: {p: o.p, ch: fin(o.ch), t: Date.now(), quando: '', src: 'manual', url: ''}})});
}

/* ---------- importação da planilha ---------- */
function dImport() {
  const D = window.__IMPORT; if (!D) return;
  const C = D.cfg.cards, fx = Object.values(D.rec), cp = Object.values(D.lanc).flatMap(m => Object.values(m.items)), li = (a, b) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`, h = t => `<h3 style="margin:18px 0 6px">${esc(t)}</h3>`;
  dlg.innerHTML = `<form id="dfi"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(21px*var(--fz))">Importar dados da planilha</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div><p class="mut" style="margin-top:6px;font-size:calc(15px*var(--fz))">Confira o que vai entrar. Depois, tudo pode ser editado ou apagado nas páginas.</p>${h('Cartões')}<ul class="il">${Object.values(C).map(c => li(c.nome, `fecha dia ${c.fecha}, vence dia ${c.vence}`)).join('')}</ul>${h(`Fixos (${fx.length})`)}<ul class="il">${fx.map(r => li(r.desc + (C[r.pg] ? ' · cartão ' + C[r.pg].nome : ''), (r.t === 'r' ? '+' : '−') + money(r.v) + ' por mês')).join('')}</ul>${h(`Compras no cartão (${cp.length})`)}<ul class="il">${cp.map(e => li(`${e.desc} · ${(C[e.pg] || {}).nome || ''}`, e.n > 1 ? `parcelas ${e.p0 || 1} a ${e.n} · ${money(e.v / e.n)} cada` : money(e.v))).join('')}</ul><p class="err" id="derr" role="alert"></p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:8px"><button type="button" class="btn" id="dno">Cancelar</button><button class="btn pri" id="dok">Importar tudo</button></div></form>`;
  $('#dx').onclick = () => dlg.close(); $('#dno').onclick = () => dlg.close();
  $('#dfi').onsubmit = async ev => { ev.preventDefault(); const b = $('#dok'); b.disabled = true; b.textContent = 'Importando…'; try { await doImport(); dlg.close(); } catch (e) { $('#derr').textContent = failMsg(e); b.disabled = false; b.textContent = 'Tentar de novo'; } };
  openDlg();
}
/* ---------- faturas de cartão ---------- */
const estData = (f, c) => c.fecha <= 25 ? dayIn(c.vence > c.fecha ? f - 1 : f - 2, c.fecha + 3) : dayIn(c.vence > c.fecha ? f : f - 1, 1);
const sOf = (i, dia, c) => dueOf(dayIn(i, dia), c) - i;
const fatPend = () => (window.__FATURAS || []).find(F => !(S.cfg && S.cfg.fat && S.cfg.fat[F.id]));
const low = x => String(x || '').toLowerCase();
function planFatura(F, op) {
  op = op || new Set((F.opcoes || []).filter(o => o.def).map(o => o.id));
  const C = cards(), ck = C[F.cartao.key] ? F.cartao.key : Object.keys(C).find(k => low(C[k].nome).trim() === low(F.cartao.nome)) || F.cartao.key, oc = C[ck] || null;
  const nc = {...(oc || {ord: Object.keys(C).length + 1}), nome: oc ? oc.nome : F.cartao.nome, fecha: F.cartao.fecha, vence: F.cartao.vence, limite: F.cartao.limite != null ? F.cartao.limite : oc ? oc.limite || 0 : 0};
  const M = mi(F.mes), pool = ents().filter(e => e.t === 'd' && e.pg === ck), used = new Set(), per = e => e.v / (e.n || 1);
  const upd = [], add = [], rm = [], rmOpt = [], mov = [], fx = [];
  for (const it of F.itens) {
    const tol = Math.max(0.15, it.v * 0.01), f = M - (it.k - 1), dOk = it.d && dueOf(it.d, nc) === f;
    const e = pool.filter(x => !used.has(x.id) && (x.n || 1) === it.n && Math.abs(per(x) - it.v) <= tol).sort((a, b) => Math.abs(per(a) - it.v) - Math.abs(per(b) - it.v))[0];
    if (!e) { add.push({it, neu: {id: nid(), t: 'd', desc: it.desc, v: r2(it.v * it.n), d: dOk ? it.d : estData(f, nc), cat: it.cat, pg: ck, n: it.n, p0: it.k > 1 ? it.k : null, est: dOk ? null : 1, c: Date.now()}}); continue; }
    used.add(e.id);
    const T = oc && e.p0 > 1 ? dueOf(e.d, oc) + e.p0 - 1 : null;
    let d = e.d, est = e.est || null;
    if (dOk) { d = it.d; est = null; } else if (dueOf(e.d, nc) !== f) { d = estData(f, nc); est = 1; }
    const p0 = T == null ? null : T - f + 1 > 1 ? Math.min(T - f + 1, it.n) : null, v = Math.abs(per(e) - it.v) > 0.005 ? r2(it.v * it.n) : e.v, desc = (it.renomear || []).includes(e.desc) ? it.desc : e.desc;
    const mud = [];
    if (desc !== e.desc) mud.push(`novo nome (era “${e.desc}”)`);
    if (v !== e.v) mud.push(it.n > 1 ? `parcela de ${money(parc(e.v, e.n, 1))} para ${money(it.v)}` : `valor de ${money(e.v)} para ${money(it.v)}`);
    if (d !== e.d) mud.push(est ? 'data estimada pela parcela da fatura' : `data da compra ${dmy(d)}/${d.slice(2, 4)}`);
    upd.push({old: e, neu: {...e, d, est, p0, v, desc}, mud, it});
  }
  for (const s of F.estornos || []) { const e = pool.find(x => !used.has(x.id) && (x.n || 1) === s.n && Math.abs(per(x) - s.v) <= (s.tol || 0.01)); if (e) { used.add(e.id); rm.push({old: e, s}); } }
  for (const x of F.remover || []) { const e = pool.find(y => !used.has(y.id) && (y.n || 1) === x.n && Math.abs(per(y) - x.v) <= 0.01 && (!x.desc || low(y.desc) === low(x.desc))); if (e) { used.add(e.id); rmOpt.push({old: e, x}); if (op.has(x.opc)) rm.push({old: e, x}); } }
  if (oc && (oc.fecha !== nc.fecha || oc.vence !== nc.vence)) for (const e of pool) if (!used.has(e.id)) {
    const f0 = dueOf(e.d, oc); if (dueOf(e.d, nc) === f0) continue;
    if (e.est) upd.push({old: e, neu: {...e, d: estData(f0, nc)}, mud: ['data estimada ajustada ao novo fechamento'], it: null}); else mov.push(e);
  }
  const RC = recs().filter(r => r.t === 'd' && r.pg === ck && (!r.fim || mi(r.fim) >= M - 2)), usedR = new Set();
  for (const x of F.fixos || []) {
    const r = !x.opc || op.has(x.opc) ? RC.find(r => !usedR.has(r.id) && x.alvo.some(a => low(r.desc).includes(low(a)))) : null, desc = x.desc || (r ? r.desc : x.alvo[0]);
    if (r) usedR.add(r.id);
    fx.push({x, r, desc, acao: !r ? 'add' : Math.abs(r.v - x.v) < 0.005 && desc === r.desc ? 'ok' : 'upd'});
  }
  const aus = RC.filter(r => !usedR.has(r.id) && (F.ausentes || []).some(a => low(r.desc).includes(low(a))));
  const sem = (F.fixos || []).filter(x => x.opc && !op.has(x.opc)).map(x => RC.find(r => !usedR.has(r.id) && x.alvo.some(a => low(r.desc).includes(low(a))))).filter(Boolean);
  const extra = r2(aus.reduce((s, r) => s + r.v, 0) + sem.reduce((s, r) => s + r.v, 0) + rmOpt.filter(o => !op.has(o.x.opc)).reduce((s, o) => s + o.x.v, 0));
  return {ck, oc, nc, M, upd, add, rm, rmOpt, mov, fx, aus, extra, op};
}
async function aplFixo(f, P) {
  const c = P.nc, M = P.M, x = f.x, ref = id => R.col('rec').doc(id);
  if (f.acao === 'add') { const id = nid(), dia = x.dia || 5; await put(ref(id), {t: 'd', desc: f.desc, v: x.v, cat: x.cat, pg: P.ck, dia, ini: ms(M - sOf(M, dia, c)), fim: null, skip: [], c: Date.now()}); return {novo: id}; }
  const r = f.r, old = {...r}; delete old.id;
  const dia = x.dia || r.dia || 5, body = {desc: f.desc, v: x.v, dia}, F0 = mi(r.ini) + sOf(mi(r.ini), r.dia || 1, c);
  if (F0 >= M) { await merge(ref(r.id), {...body, ini: ms(F0 - sOf(F0, dia, c))}); return {id: r.id, old}; }
  await merge(ref(r.id), {fim: ms(M - 1 - sOf(M - 1, r.dia || 1, c))});
  const id = nid(); await put(ref(id), {t: 'd', cat: r.cat, pg: P.ck, ...body, ini: ms(M - sOf(M, dia, c)), fim: r.fim || null, skip: (r.skip || []).filter(s => mi(s) >= M), c: Date.now()});
  return {id: r.id, old, novo: id};
}
function dFatura() {
  const F = fatPend(); if (!F) return;
  let op = new Set((F.opcoes || []).filter(o => o.def).map(o => o.id));
  const li = (a, b, s) => `<li><span>${esc(a)}${s ? `<br><small class="mut">${esc(s)}</small>` : ''}</span><b>${esc(b)}</b></li>`, h = t => `<h3 style="margin:18px 0 6px">${esc(t)}</h3>`, ul = a => `<ul class="il">${a.join('')}</ul>`;
  const pv = it => it.n > 1 ? `${it.k} de ${it.n} · ${money(it.v)}` : money(it.v), dd = d => `${dmy(d)}/${d.slice(2, 4)}`, mes = MES[mi(F.mes) % 12];
  const soma = r2(F.itens.reduce((s, it) => s + it.v, 0) + (F.fixos || []).reduce((s, x) => s + x.v, 0)), fora = r2((F.fora || []).reduce((s, x) => s + x[1], 0));
  const body = () => {
    const P = planFatura(F, op), conf = P.upd.filter(u => u.it), aj = P.upd.filter(u => !u.it), ign = (F.estornos || []).filter(s => !P.rm.some(r => r.s === s));
    const card = P.oc && (P.oc.fecha !== P.nc.fecha || P.oc.vence !== P.nc.vence) || !P.oc || F.cartao.limite != null;
    const fxl = P.fx.map(f => f.acao === 'ok' ? li(f.desc, money(f.x.v) + ' por mês', 'confere com a fatura') : f.acao === 'upd' ? li(f.desc, money(f.x.v) + ' por mês', (f.desc !== f.r.desc ? `entra no lugar de “${f.r.desc}” · ` : '') + (Math.abs(f.r.v - f.x.v) >= 0.005 ? `era ${money(f.r.v)}` : 'mesmo valor') + (f.x.orig ? ' · ' + f.x.orig : '')) : li(f.desc, money(f.x.v) + ' por mês', 'novo fixo' + (f.x.orig ? ' · ' + f.x.orig : '')));
    const opl = (F.opcoes || []).filter(o => !(F.remover || []).some(x => x.opc === o.id) || P.rmOpt.some(r => r.x.opc === o.id));
    return `<div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(21px*var(--fz))">${esc(F.titulo)}</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin-top:6px;font-size:calc(15px*var(--fz))">Vencimento em ${dmy(F.venc)}/${F.venc.slice(0, 4)}. Confira o que vai mudar. Depois, tudo pode ser editado nas páginas.</p>
${opl.length ? h('Precisam da sua decisão') + opl.map(o => `<label class="ck" style="align-items:flex-start;font-size:calc(15px*var(--fz));padding:6px 0"><input type="checkbox" data-op="${esc(o.id)}"${op.has(o.id) ? ' checked' : ''} style="margin-top:1px;flex:none">${esc(o.txt)}</label>`).join('') : ''}
${card ? h('Cartão ' + P.nc.nome) + ul([li('Fecha no dia', P.oc && P.oc.fecha !== P.nc.fecha ? `${P.oc.fecha} → ${P.nc.fecha}` : String(P.nc.fecha)), li('Vence no dia', P.oc && P.oc.vence !== P.nc.vence ? `${P.oc.vence} → ${P.nc.vence}` : String(P.nc.vence)), F.cartao.limite != null ? li('Limite', money(P.nc.limite)) : '']) : ''}
${conf.length ? h(`Já estavam no sistema (${conf.length})`) + ul(conf.map(u => li(u.neu.desc, pv(u.it), u.mud.length ? u.mud.join(' · ') : 'já estava certa'))) : ''}
${P.add.length ? h(`Entram no sistema (${P.add.length})`) + ul(P.add.map(a => li(a.neu.desc, pv(a.it), (a.neu.est ? 'data estimada' : `compra de ${dd(a.neu.d)}`) + ` · ${a.it.cat}${a.it.orig && a.it.orig !== a.neu.desc ? ' · ' + a.it.orig : ''}`))) : ''}
${P.fx.length ? h('Fixos no cartão') + ul(fxl) : ''}
${P.rm.length ? h('Saem do sistema') + ul(P.rm.map(r => li(r.old.desc, (r.old.n || 1) > 1 ? `${money(per1(r.old))} em ${r.old.n}x` : money(r.old.v), r.s ? 'foi estornada' : 'não está na fatura'))) : ''}
${aj.length ? h('Outras compras do cartão') + ul(aj.map(u => li(u.old.desc, 'mesma fatura', u.mud.join('')))) : ''}
${P.mov.length ? h('Mudam de fatura com o novo fechamento') + ul(P.mov.map(e => li(e.desc, `compra de ${dmy(e.d)}`))) : ''}
${P.aus.length ? h('Fixos que não apareceram nesta fatura') + ul(P.aus.map(r => li(r.desc, money(r.v) + ' por mês', 'continua no sistema'))) : ''}
${(F.fora || []).length ? h('Ficam de fora, como você pediu') + ul(F.fora.map(x => li(x[0], money(x[1])))) : ''}
${ign.length ? `<p class="mut sm" style="margin-top:10px">Estornos ignorados: ${esc(ign.map(s => `${s.desc} (${money(s.total)})`).join(' e '))}. A compra e o estorno não entram.</p>` : ''}
${(F.notas || []).map(n => `<p class="mut sm" style="margin-top:6px">${esc(n)}</p>`).join('')}
<p style="margin-top:14px;font-size:calc(15px*var(--fz))">Os itens desta fatura somam <b>${money(soma)}</b> em ${mes}. A fatura do banco é de ${money(F.banco)}${fora ? `: a diferença de ${money(fora)} são os itens que ficaram de fora.` : '.'}${P.extra > 0 ? ` No sistema, o ${esc(P.nc.nome)} de ${mes} fica ${money(P.extra)} acima, por causa do que continua lá sem ter aparecido nesta fatura.` : ''}</p>
<p class="err" id="derr" role="alert"></p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:8px"><button type="button" class="btn" id="dno">Cancelar</button><button class="btn pri" id="dok">Aplicar fatura</button></div>`;
  };
  const per1 = e => parc(e.v, e.n || 1, 1);
  const draw1 = () => {
    const y = dlg.scrollTop; $('#dff').innerHTML = body(); dlg.scrollTop = y;
    $('#dx').onclick = () => dlg.close(); $('#dno').onclick = () => dlg.close();
    for (const c of $$('#dff input[data-op]')) c.onchange = () => { c.checked ? op.add(c.dataset.op) : op.delete(c.dataset.op); draw1(); const n = $(`#dff input[data-op="${c.dataset.op}"]`); if (n) n.focus(); };
  };
  dlg.innerHTML = '<form id="dff"></form>'; draw1();
  $('#dff').onsubmit = async ev => { ev.preventDefault(); const b = $('#dok'); b.disabled = true; b.textContent = 'Aplicando…'; try { await doFatura(F, planFatura(F, op)); dlg.close(); } catch (e) { $('#derr').textContent = failMsg(e); b.disabled = false; b.textContent = 'Tentar de novo'; } };
  openDlg();
}
async function doFatura(F, P) {
  await saveCards({[P.ck]: P.nc});
  for (const u of P.upd) await putEntry(u.neu, u.old.m);
  for (const a of P.add) await putEntry(a.neu);
  for (const r of P.rm) await merge(R.col('lanc').doc(r.old.m), {items: {[r.old.id]: null}});
  const fr = [];
  for (const f of P.fx) if (f.acao !== 'ok') fr.push(await aplFixo(f, P));
  await merge(R.cfg(), {fat: {[F.id]: 'ok'}});
  toast(`${F.titulo} aplicada.`, async () => {
    for (const x of fr) { if (x.novo) await del(R.col('rec').doc(x.novo)); if (x.id) await put(R.col('rec').doc(x.id), x.old); }
    for (const a of P.add) await merge(R.col('lanc').doc(a.neu.d.slice(0, 7)), {items: {[a.neu.id]: null}});
    for (const u of P.upd) await putEntry(u.old, u.neu.d.slice(0, 7));
    for (const r of P.rm) await putEntry(r.old);
    await merge(R.cfg(), {cards: {[P.ck]: P.oc || null}, fat: {[F.id]: null}});
  });
}
async function doImport() {
  const D = window.__IMPORT, cf = {onb: true, imp: 'planilha'};
  if (!(S.cfg && S.cfg.cards && Object.keys(S.cfg.cards).length)) cf.cards = D.cfg.cards;
  for (const [id, r] of Object.entries(D.rec)) await put(R.col('rec').doc(id), r);
  for (const [m, d] of Object.entries(D.lanc)) await merge(R.col('lanc').doc(m), {m, items: d.items});
  await merge(R.cfg(), cf);
  toast('Dados da planilha importados.', async () => {
    for (const id of Object.keys(D.rec)) await del(R.col('rec').doc(id));
    for (const [m, d] of Object.entries(D.lanc)) await merge(R.col('lanc').doc(m), {items: Object.fromEntries(Object.keys(d.items).map(k => [k, null]))});
    await merge(R.cfg(), {imp: null});
  });
}

/* ---------- preferências da conta: menu, cor, largura, privacidade ---------- */
const NAVI = {inicio: ['layout-dashboard', 'Visão geral'], receitas: ['circle-arrow-down', 'Receitas'], despesas: ['circle-arrow-up', 'Despesas'], cartoes: ['credit-card', 'Cartões'], parcelas: ['layers', 'Parcelamentos'], fixos: ['receipt', 'Assinaturas'], orcamento: ['chart-pie', 'Orçamento'], metas: ['target', 'Metas'], investimentos: ['chart-line', 'Investimentos'], insights: ['lightbulb', 'Insights'], config: ['settings', 'Configurações']};
const DEFORD = ['inicio', 'receitas', 'despesas', 'cartoes', 'parcelas', 'fixos', 'orcamento', 'metas', 'investimentos', 'insights', 'config'];
const PALS = [['azul', 'Azul', '#3ea2f2', '#6cc3ff'], ['turquesa', 'Turquesa', '#14b8a6', '#2dd4bf'], ['verde', 'Verde', '#22c55e', '#4ade80'], ['violeta', 'Violeta', '#7c4ddb', '#b197fc'], ['indigo', 'Índigo', '#5458e8', '#8b93fa'], ['grafite', 'Grafite', '#5b6b82', '#9aa9bd']];
const DEFUI = {ord: DEFORD, ocu: [], swo: 252, rh: 0, cor: 'azul', ini: 'inicio', bl: 15, priv: 0, tour: 0, vistos: {}};
function ui() {
  const u = {...DEFUI, ...((S.cfg && S.cfg.ui) || {}), ...S.uiPend};
  const ord = (Array.isArray(u.ord) ? u.ord : []).filter(v => NAVI[v]);
  for (const v of DEFORD) if (!ord.includes(v)) ord.splice(v === 'config' ? ord.length : Math.max(0, ord.indexOf('config') < 0 ? ord.length : ord.indexOf('config')), 0, v);
  u.ord = [...new Set(ord)];
  u.ocu = (Array.isArray(u.ocu) ? u.ocu : []).filter(v => NAVI[v] && v !== 'config');
  u.swo = Math.min(360, Math.max(200, +u.swo || 252)); u.rh = u.rh ? 1 : 0; u.priv = u.priv ? 1 : 0;
  if (!PALS.some(p => p[0] === u.cor)) u.cor = 'azul';
  if (!NAVI[u.ini]) u.ini = 'inicio';
  u.bl = [0, 5, 15, 30, 60].includes(+u.bl) ? +u.bl : 15;
  u.tour = u.tour ? 1 : 0; u.vistos = u.vistos && typeof u.vistos === 'object' ? u.vistos : {};
  if (!['pt', 'en', 'es'].includes(u.lang)) u.lang = LANG;
  for (const [k, vs] of Object.entries(LAYG)) if (!vs.includes(u[k])) u[k] = vs[0];
  u.gr = u.gr && typeof u.gr === 'object' ? u.gr : {}; u.lay = u.lay && typeof u.lay === 'object' ? u.lay : {};
  return u;
}
let uiKey = '';
function uiSync() {
  logoSync();
  if (!S.ready.has('cfg') && !Object.keys(S.uiPend).length) { if (!uiKey) navHTML(DEFUI); return; }
  const u = ui(), k = JSON.stringify(u); if (k === uiKey) return; uiKey = k;
  const h = document.documentElement;
  h.dataset.cor = u.cor; store('cor', u.cor);
  if (!h.classList.contains('rzing')) h.style.setProperty('--swo', u.swo + 'px'); store('swo', String(u.swo));
  h.classList.toggle('rh', !!u.rh); store('rh', u.rh ? '1' : '0');
  h.classList.toggle('priv', !!u.priv);
  const o = $('#olho'); o.setAttribute('aria-pressed', !!u.priv); o.setAttribute('aria-label', u.priv ? 'Mostrar valores' : 'Ocultar valores'); o.title = o.getAttribute('aria-label'); o.querySelector('use').setAttribute('href', u.priv ? '#i-eye-off' : '#i-eye');
  $('#rz').setAttribute('aria-valuenow', u.swo);
  setLang(u.lang);
  layGlobal(u);
  navHTML(u);
}
function navHTML(u) {
  const v = view();
  $('#nav').innerHTML = u.ord.filter(x => !u.ocu.includes(x)).map(x => `<a class="nv" href="#${x}" title="${esc(NAVI[x][1])}" aria-label="${esc(NAVI[x][1])}" aria-current="${x === v ? 'page' : 'false'}"><svg class="ic"><use href="#i-${NAVI[x][0]}"/></svg><span>${esc(NAVI[x][1])}</span></a>`).join('');
}
async function saveUI(ch) {
  S.uiPend = {...S.uiPend, ...ch}; uiKey = ''; draw();
  try { await merge(R.cfg(), {ui: ch}); } catch (x) { toast(failMsg(x)); }
}
const darkNow = () => { const m = document.documentElement.dataset.mode; return m ? m === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
function swmSync() { const on = darkNow(), b = $('#swm'); b.setAttribute('aria-checked', on); b.querySelector('use').setAttribute('href', on ? '#i-moon' : '#i-sun'); }

/* ---------- contas, senha e bloqueio ---------- */
const AU = {doc: null, acc: null, st: 'carregando', fails: 0, wait: 0, last: Date.now(), legado: false, msg: ''};
const tenc = new TextEncoder(), b64 = u8 => btoa(String.fromCharCode(...u8)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), rnd = n => crypto.getRandomValues(new Uint8Array(n));
const ITER = 210000, RCA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
async function pbk(pw, salt, it) { const k = await crypto.subtle.importKey('raw', tenc.encode(pw), 'PBKDF2', false, ['deriveBits']); return b64(new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: it}, k, 256))); }
const eqc = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; };
async function mkHash(pw) { const salt = b64(rnd(16)); return {salt, hash: await pbk(pw, salt, ITER), it: ITER}; }
async function okHash(pw, h) { return !!(h && h.salt && h.hash) && eqc(await pbk(pw, h.salt, h.it || ITER), h.hash); }
const mkCode = () => { const r = rnd(12); let s = ''; for (let i = 0; i < 12; i++) s += RCA[r[i] % 32]; return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`; };
const normCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const normUser = s => String(s || '').trim().toLowerCase();
const okEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const contas = () => Object.entries((AU.doc && AU.doc.contas) || {}).filter(([, a]) => a && a.pw && a.usuario).map(([id, a]) => ({...a, id}));
const contaAt = () => contas().find(a => a.id === AU.acc) || null;
async function authSave(id, ch) {
  if (window.__SRV) { const p = {}; for (const k of ['nome', 'tel', 'foto']) if (k in ch) p[k] = ch[k]; if (Object.keys(p).length) await window.__SRV.salvarConta(p); const c = {...((AU.doc && AU.doc.contas) || {})}; c[id] = {...(c[id] || {}), ...p}; AU.doc = {...(AU.doc || {}), contas: c}; return; }
  await merge(R.auth(), {contas: {[id]: ch}}); const c = {...((AU.doc && AU.doc.contas) || {})}; c[id] = {...(c[id] || {}), ...ch}; AU.doc = {...(AU.doc || {}), contas: c}; }
const lockUI = on => { const h = document.documentElement; h.classList.toggle('lk', on); for (const el of [$('#side'), $('.main')]) el.inert = on; $('#auth').hidden = !on; };

async function authStart() {
  AU.st = 'carregando'; authDraw();
  let snap = null;
  for (let t = 0; t < 3 && !snap; t++) { try { const s = await R.auth().get(); if (s.exists || !(s.metadata && s.metadata.fromCache)) snap = s; } catch {} if (!snap) await new Promise(r => setTimeout(r, 1200)); }
  if (!snap) { AU.st = 'erro'; authDraw(); return; }
  AU.doc = snap.exists ? snap.data() : {contas: {}};
  if (!contas().length) { try { const c = await db.doc(`data/users/${uid}/cfg`).get(); AU.legado = !!c.exists; } catch { AU.legado = false; } }
  AU.st = contas().length ? 'entrar' : 'novo'; authDraw();
}
function authField(k, l, t, ac, extra = '') { const inp = `<input id="au_${k}" name="${k}" type="${t}" autocomplete="${ac}" ${t === 'password' ? 'autocapitalize="none" autocorrect="off" spellcheck="false" ' : ''}${extra}>`; return `<div class="f"><label for="au_${k}">${esc(l)}</label>${t === 'password' ? `<div class="pw">${inp}<button type="button" class="pwv" aria-label="Mostrar senha" aria-pressed="false" title="Mostrar senha"><svg class="ic" aria-hidden="true"><use href="#i-eye"/></svg></button></div>` : inp}</div>`; }
function authDraw() {
  const st = AU.st, b = $('#authb'), head = (t, s) => `<div class="abh"><span class="logo" aria-hidden="true">${AU.st === 'lock' && contaAt() ? avHTML(contaAt()) : 'R$'}</span><div><h2 id="authh">${esc(t)}</h2>${s ? `<p class="sm2">${esc(s)}</p>` : ''}</div></div>`, err = '<p class="err" id="auerr" role="alert"></p>';
  lockUI(st !== 'ok'); logoSync();
  if (st === 'ok') { b.innerHTML = ''; return; }
  const a = contaAt();
  if (st === 'carregando') b.innerHTML = head('Controle financeiro', 'Carregando…');
  else if (st === 'semdb') b.innerHTML = head('Controle financeiro', AU.msg || 'Entre na sua conta do Claude para usar o controle financeiro.');
  else if (st === 'erro') b.innerHTML = head('Não foi possível carregar', 'As contas não carregaram agora. Verifique a conexão.') + '<div class="bt"><button class="btn pri" data-a="tentar">Tentar de novo</button></div>';
  else if (st === 'entrar') b.innerHTML = head('Entrar', 'Use seu usuário e sua senha.') + `<form data-f="entrar" novalidate>${authField('usuario', 'Usuário', 'text', 'username', 'autocapitalize="none" spellcheck="false" required')}${authField('senha', 'Senha', 'password', 'current-password', 'required')}${err}<div class="bt"><button class="btn pri">Entrar</button></div></form><div class="lks"><button class="lnk" data-a="rec">Esqueci a senha</button><button class="lnk" data-a="novo">Criar outra conta</button></div>`;
  else if (st === 'lock') b.innerHTML = head('Tela bloqueada', a ? `Olá, ${a.nome}. Digite sua senha para continuar.` : 'Digite sua senha para continuar.') + `<form data-f="lock" novalidate><input type="text" name="usuario" autocomplete="username" value="${esc(a ? a.usuario : '')}" hidden>${authField('senha', 'Senha', 'password', 'current-password', 'required')}${err}<div class="bt"><button class="btn pri">Desbloquear</button></div></form><div class="lks"><button class="lnk" data-a="rec">Esqueci a senha</button><button class="lnk" data-a="sair">Entrar com outra conta</button></div>`;
  else if (st === 'novo') { const pri = !contas().length; b.innerHTML = head(pri ? 'Criar sua conta' : 'Criar outra conta', pri ? (AU.legado ? 'Esta conta vai ficar com os dados que já estão no controle.' : 'Seus dados ficam guardados nesta conta.') : 'A conta nova começa vazia, com dados separados das outras.') + `<form data-f="novo" novalidate>${authField('nome', 'Seu nome', 'text', 'name', 'required maxlength="60"')}${authField('usuario', 'Usuário para entrar', 'text', 'username', 'autocapitalize="none" spellcheck="false" required maxlength="30"')}<p class="hint" style="margin-top:-8px">Letras, números, ponto, hífen ou sublinhado.</p>${authField('email', 'E-mail', 'email', 'email', 'required maxlength="120"')}${authField('tel', 'Telefone (opcional)', 'tel', 'tel', 'maxlength="25"')}${authField('senha', 'Senha', 'password', 'new-password', 'required')}<p class="hint" style="margin-top:-8px">Pelo menos 6 caracteres. Quanto maior, mais segura.</p>${authField('senha2', 'Repita a senha', 'password', 'new-password', 'required')}${err}<div class="bt"><button class="btn pri">Criar conta</button></div></form>${pri ? '' : '<div class="lks"><button class="lnk" data-a="entrar">Voltar para entrar</button></div>'}`; }
  else if (st === 'rec') b.innerHTML = head('Recuperar a senha', 'Use o código de recuperação que apareceu quando a conta foi criada.') + `<form data-f="rec" novalidate>${authField('usuario', 'Usuário ou e-mail', 'text', 'username', 'autocapitalize="none" spellcheck="false" required')}${authField('codigo', 'Código de recuperação', 'text', 'one-time-code', 'autocapitalize="characters" spellcheck="false" required placeholder="XXXX-XXXX-XXXX"')}${authField('senha', 'Nova senha', 'password', 'new-password', 'required')}${authField('senha2', 'Repita a nova senha', 'password', 'new-password', 'required')}${err}<div class="bt"><button class="btn pri">Trocar a senha</button></div></form><p class="sm2" style="margin-top:12px">Sem o código não dá para recuperar a senha por aqui. O envio por e-mail ainda não está ligado.</p><div class="lks"><button class="lnk" data-a="${AU.acc ? 'lock' : 'entrar'}">Voltar</button></div>`;
  else if (st === 'codigo') b.innerHTML = head('Guarde seu código', 'Ele é a forma de recuperar a conta se você esquecer a senha. Ele não aparece de novo.') + `<div class="cod" id="aucod">${esc(AU.code || '')}</div><div class="bt" style="margin-top:0"><button class="btn" data-a="copiar"><svg class="ic"><use href="#i-check"/></svg>Copiar código</button></div><label class="ck" style="margin-top:10px"><input type="checkbox" id="auok">Anotei o código num lugar seguro</label><div class="bt"><button class="btn pri" data-a="seguir" disabled>Continuar</button></div>`;
  const first = b.querySelector('input:not([hidden]):not([type=checkbox])'); if (first) setTimeout(() => first.focus(), 30);
}
const auErr = m => { const e = $('#auerr'); if (e) e.textContent = m; };
async function entrou(a) {
  histLimpa();
  AU.acc = a.id; AU.fails = 0; AU.last = Date.now();
  const novaPf = a.base === 'legado' ? null : a.id;
  if (S.perfil !== novaPf || !S.uns.length) { sairDados(); S.perfil = novaPf; sub(); }
  authSave(a.id, {ult: new Date().toISOString()}).catch(() => {});
  AU.st = 'ok'; authDraw(); uiKey = ''; draw();
  if (!location.hash || location.hash === '#') { const go = () => { const u = ui(); if (u.ini !== 'inicio') location.hash = '#' + u.ini; }; if (S.ready.has('cfg')) go(); else setTimeout(go, 1500); }
}
function sairDados() {
  histLimpa();
  for (const f of S.uns) try { f(); } catch {} S.uns = []; clearTimeout(S.slowT);
  Object.assign(S, {cfg: null, lanc: {}, rec: {}, ops: {}, metas: {}, cot: {}, pagas: {}, uiPend: {}, cv: {}, open: new Set()}); S.ready.clear(); uiKey = ''; draw();
}
function bloquear() { if (AU.st !== 'ok') return; AU.st = 'lock'; dlg.open && dlg.close(); authDraw(); }
function sairConta() { if (window.__SRV) return window.__SRV.sair(); AU.acc = null; sairDados(); S.perfil = null; AU.st = contas().length ? 'entrar' : 'novo'; authDraw(); }
async function authSubmit(f, form) {
  const g = k => (form.elements[k] ? form.elements[k].value : ''), btn = form.querySelector('.btn.pri');
  if (AU.wait > Date.now()) return auErr(`Muitas tentativas. Espere ${Math.ceil((AU.wait - Date.now()) / 1000)} segundos.`);
  const falhou = m => { AU.fails++; if (AU.fails >= 5) AU.wait = Date.now() + Math.min(300, 30 * 2 ** (AU.fails - 5)) * 1000; auErr(m); };
  btn.disabled = true; const t0 = btn.textContent; btn.textContent = 'Aguarde…';
  try {
    if (f === 'lock' && window.__SRV) {
      if (!g('senha')) return auErr('Digite sua senha.');
      await window.__SRV.desbloquear(g('senha')); AU.last = Date.now(); AU.st = 'ok'; authDraw(); draw();
    } else if (f === 'entrar' || f === 'lock') {
      const u = normUser(f === 'lock' ? (contaAt() || {}).usuario : g('usuario')), a = contas().find(x => x.usuario === u);
      if (!u || !g('senha')) return auErr('Preencha usuário e senha.');
      if (!a || !(await okHash(g('senha'), a.pw))) return falhou(f === 'lock' ? 'Senha incorreta.' : 'Usuário ou senha incorretos.');
      await entrou(a);
    } else if (f === 'novo') {
      const nome = g('nome').trim().replace(/\s+/g, ' '), u = normUser(g('usuario')), email = g('email').trim().toLowerCase(), tel = g('tel').trim(), pw = g('senha');
      if (!nome) return auErr('Preencha seu nome.');
      if (!/^[a-z0-9._-]{3,30}$/.test(u)) return auErr('O usuário precisa ter de 3 a 30 letras ou números, sem espaços.');
      if (contas().some(x => x.usuario === u)) return auErr('Esse usuário já existe. Escolha outro.');
      if (!okEmail(email)) return auErr('Confira o e-mail.');
      if (tel && !/^[+()\d\s-]{8,25}$/.test(tel)) return auErr('Confira o telefone.');
      if (pw.length < 6) return auErr('A senha precisa ter pelo menos 6 caracteres.');
      if (pw !== g('senha2')) return auErr('As duas senhas não são iguais.');
      const id = 'a' + nid(), code = mkCode(), base = contas().length ? 'pf' : 'legado';
      await authSave(id, {nome, usuario: u, email, tel, pw: await mkHash(pw), rc: await mkHash(normCode(code)), base, criado: new Date().toISOString()});
      AU.code = code; AU.depois = id; AU.st = 'codigo'; authDraw();
    } else if (f === 'rec') {
      const q = normUser(g('usuario')), a = contas().find(x => x.usuario === q || x.email === q), pw = g('senha');
      if (!q || !g('codigo')) return auErr('Preencha usuário e código.');
      if (pw.length < 6) return auErr('A nova senha precisa ter pelo menos 6 caracteres.');
      if (pw !== g('senha2')) return auErr('As duas senhas não são iguais.');
      if (!a || !(await okHash(normCode(g('codigo')), a.rc))) return falhou('Usuário ou código incorretos.');
      const code = mkCode();
      await authSave(a.id, {pw: await mkHash(pw), rc: await mkHash(normCode(code))});
      AU.code = code; AU.depois = a.id; AU.st = 'codigo'; authDraw();
    }
  } catch (x) { auErr(failMsg(x)); } finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = t0; } }
}
$('#authb').addEventListener('submit', e => { const f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault(); authSubmit(f.dataset.f, f); });
$('#authb').addEventListener('change', e => { if (e.target.id === 'auok') $('#authb [data-a="seguir"]').disabled = !e.target.checked; });
$('#authb').addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (window.__SRV && (a === 'tentar' || a === 'rec' || a === 'sair')) return a === 'tentar' ? location.reload() : window.__SRV.sair(a === 'rec' ? '/esqueci' : '/login');
  if (a === 'tentar') return authStart();
  if (a === 'sair') return sairConta();
  if (a === 'copiar') { try { await navigator.clipboard.writeText(AU.code); b.lastChild.textContent = 'Copiado'; } catch { const r = document.createRange(); r.selectNodeContents($('#aucod')); getSelection().removeAllRanges(); getSelection().addRange(r); b.lastChild.textContent = 'Selecionado: copie com Ctrl+C'; } return; }
  if (a === 'seguir') { const c = contas().find(x => x.id === AU.depois); AU.code = ''; AU.depois = null; if (c && AU.acc === c.id && S.uns.length) { AU.st = 'ok'; authDraw(); return; } if (c) return entrou(c); AU.st = 'entrar'; return authDraw(); }
  AU.st = a; authDraw();
});
/* olho nos campos de senha: mostra o que foi digitado antes de confirmar */
document.addEventListener('click', e => {
  const b = e.target.closest('.pwv'); if (!b) return; const i = b.parentNode.querySelector('input'); if (!i) return;
  const show = i.type === 'password'; i.type = show ? 'text' : 'password';
  const l = show ? 'Ocultar senha' : 'Mostrar senha'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', l); b.title = l; b.querySelector('use').setAttribute('href', show ? '#i-eye-off' : '#i-eye');
  i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch {}
});
/* bloqueio automático por falta de uso */
for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']) addEventListener(ev, () => { AU.last = Date.now(); }, {passive: true, capture: true});
const autoLock = () => { const m = ui().bl; if (AU.st === 'ok' && m > 0 && Date.now() - AU.last > m * 60000) bloquear(); };
setInterval(autoLock, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) autoLock(); });

/* ---------- tela de configurações ---------- */
function rConfigMais() {
  const u = ui(), a = contaAt();
  rConfigSec();
  $('#cfav').innerHTML = a ? avHTML(a) : '?'; $('#cffoto').querySelector('span').textContent = a && fotoOk(a.foto) ? 'Trocar foto' : 'Colocar foto'; $('#cffx').hidden = !(a && fotoOk(a.foto)); $('#cfavh').hidden = !!(a && fotoOk(a.foto)); $('#cffoto').disabled = !a; $('#cfnm').textContent = a ? a.nome : 'Sem conta conectada'; $('#cfus').textContent = a ? '@' + a.usuario : '';
  $('#cfdados').innerHTML = a ? [['E-mail', a.email || '—'], ['Telefone', a.tel || '—'], ['Último acesso', a.ult ? new Date(a.ult).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'}) : '—']].map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('') : '';
  for (const id of ['#cfed', '#cfpw', '#cfrc', '#cflk', '#cfout']) $(id).disabled = !a;
  const sel = $('#cfbl'); if (document.activeElement !== sel) sel.value = String(u.bl);
  $('#cfpriv').checked = !!u.priv; $('#cftour').checked = !!u.tour;
  const lp = $('#cflay'); if (lp && !lp.children.length) lp.innerHTML = Object.keys(LAYB).filter(v => NAVI[v]).map(v => `<button type="button" class="acb" data-lay="${v}">${ico(NAVI[v][0])}<span>${esc(NAVI[v][1])}</span></button>`).join('');
  const ol = $('#cford');
  if (!document.documentElement.classList.contains('dragging')) {
    const fa = document.activeElement, fk = fa && ol.contains(fa) ? [fa.closest('li').dataset.v, fa.classList.contains('grip') ? '.grip' : 'input'] : S.ordFoco ? [S.ordFoco, '.grip'] : null; S.ordFoco = null;
    ol.innerHTML = u.ord.map((v, n) => { const off = u.ocu.includes(v), L = NAVI[v][1]; return `<li data-v="${v}" class="${off ? 'off' : ''}"><button type="button" class="grip" aria-label="Mover ${esc(L)}. Arraste, ou use as setas para cima e para baixo.">${ico('grip-vertical')}</button><span class="n">${n + 1}</span>${ico(NAVI[v][0])}<span class="nm">${esc(L)}</span><input type="checkbox" class="tg" role="switch" data-k="vis" ${off ? '' : 'checked'} ${v === 'config' ? 'disabled' : ''} aria-label="Mostrar ${esc(L)} no menu"></li>`; }).join('');
    if (fk) { const el = ol.querySelector(`li[data-v="${fk[0]}"] ${fk[1]}`); if (el) el.focus({preventScroll: true}); }
  }
  const C = cards(), ks = Object.keys(C);
  $('#cfcards').innerHTML = ks.length ? ks.map(k => { const c = C[k], b = bancoDe(k, c); return `<li data-k="${esc(k)}">${cdiHTML(k, c)}<div><b>${esc(c.nome)}</b><small>${b && b[0] !== 'outro' ? esc(b[1]) + ' · ' : ''}fecha dia ${c.fecha} · vence dia ${c.vence}${c.limite ? ' · limite ' + money(c.limite) : ''}</small></div>${kebab([['data-ce', 'pencil', 'Editar'], ['data-cl', 'image', c.logo ? 'Trocar logo' : 'Colocar logo'], c.logo && ['data-clx', 'x', 'Tirar logo'], ['data-cx', 'trash-2', 'Excluir', 1]])}</li>`; }).join('') : '<li><div><small>Nenhum cartão cadastrado.</small></div></li>';
  const rg = $('#cfsw'); if (document.activeElement !== rg || rg.dataset.v !== String(u.swo)) { rg.value = u.swo; rg.dataset.v = String(u.swo); } $('#cfswv').textContent = (+rg.value || u.swo) + ' px';
  for (const r of $$('#cfrh input')) r.checked = +r.value === u.rh;
  const ini = $('#cfini'); if (document.activeElement !== ini) { ini.innerHTML = u.ord.map(v => `<option value="${v}">${esc(NAVI[v][1])}</option>`).join(''); ini.value = u.ini; }
  const pend = S.palSel || u.cor, pal = $('#cfpal');
  if (!pal.contains(document.activeElement) || pal.dataset.k !== pend) { pal.dataset.k = pend; pal.innerHTML = PALS.map(([k, n, l, dk]) => `<button type="button" role="radio" data-p="${k}" aria-checked="${k === pend}" tabindex="${k === pend ? 0 : -1}"><i style="--a1:${l};--a2:${dk}"></i><span>${esc(n)}${k === u.cor ? '<small>em uso</small>' : ''}</span></button>`).join(''); }
  const mock = t => `<div class="pvt">${t}</div><div class="pvx"><div class="pva"><b></b><span class="on">Visão geral</span><span>Despesas</span><span>Cartões</span></div><div class="pvm"><div class="pvk"><small>Saldo do mês</small><b>R$ 1.250,00</b></div><div class="pvg"><i style="height:55%"></i><i style="height:80%"></i><i style="height:40%"></i><i style="height:95%"></i><i style="height:65%"></i><i style="height:30%"></i></div><div class="pvr"><span class="pbn">+ Novo lançamento</span><span class="tag">Aberta</span></div></div></div>`;
  for (const [id, t] of [['#pvl', 'Modo claro'], ['#pvd', 'Modo escuro']]) { const el = $(id); if (el.dataset.k !== pend) { el.dataset.k = pend; el.dataset.cor = pend; el.innerHTML = mock(t); } }
  $('#cfapl').disabled = pend === u.cor; $('#cfdes').hidden = pend === u.cor;
  $('#cfpst').textContent = pend === u.cor ? `Cor em uso: ${PALS.find(p => p[0] === u.cor)[1]}.` : `Ainda não aplicada. A cor em uso é ${PALS.find(p => p[0] === u.cor)[1]}.`;
}
function dDados() {
  const a = contaAt(); if (!a) return;
  if (window.__SRV) return form({title: 'Editar dados da conta', note: `Usuário para entrar: ${a.usuario}. E-mail: ${a.email}. Para trocar o e-mail, use Segurança da conta.`, fields: [{k: 'nome', l: 'Nome', v: a.nome, req: 1}, {k: 'tel', l: 'Telefone (opcional)', v: a.tel || ''}],
    onSave: async o => { if (o.tel && !/^[+()\d\s-]{8,25}$/.test(o.tel)) throw {msg: 'Confira o telefone.'}; await authSave(a.id, {nome: String(o.nome).replace(/\s+/g, ' ').trim(), tel: o.tel || ''}); toast('Dados da conta salvos.'); draw(); }});
  form({title: 'Editar dados da conta', note: `Usuário para entrar: ${a.usuario}`, fields: [{k: 'nome', l: 'Nome', v: a.nome, req: 1}, {k: 'email', l: 'E-mail', v: a.email || '', req: 1}, {k: 'tel', l: 'Telefone (opcional)', v: a.tel || ''}],
    onSave: async o => { const email = String(o.email).toLowerCase(); if (!okEmail(email)) throw {msg: 'Confira o e-mail.'}; if (o.tel && !/^[+()\d\s-]{8,25}$/.test(o.tel)) throw {msg: 'Confira o telefone.'}; await authSave(a.id, {nome: String(o.nome).replace(/\s+/g, ' '), email, tel: o.tel || ''}); toast('Dados da conta salvos.'); draw(); }});
}
function dSenha() {
  const a = contaAt(); if (!a) return;
  if (window.__SRV) return form({title: 'Trocar senha', note: 'As outras sessões abertas da sua conta serão encerradas.', fields: [{k: 'atual', l: 'Senha atual', t: 'password', req: 1}, {k: 'nova', l: 'Nova senha', t: 'password', req: 1, h: 'Pelo menos 12 caracteres. Uma frase curta funciona bem.'}, {k: 'nova2', l: 'Repita a nova senha', t: 'password', req: 1}], save: 'Trocar senha',
    onSave: async o => { if (o.nova !== o.nova2) throw {msg: 'As duas senhas novas não são iguais.'}; await window.__SRV.trocarSenha(o.atual, o.nova); toast('Senha trocada. As outras sessões foram encerradas.'); }});
  form({title: 'Trocar senha', fields: [{k: 'atual', l: 'Senha atual', t: 'password', req: 1}, {k: 'nova', l: 'Nova senha', t: 'password', req: 1, h: 'Pelo menos 6 caracteres.'}, {k: 'nova2', l: 'Repita a nova senha', t: 'password', req: 1}], save: 'Trocar senha',
    onSave: async o => { if (!(await okHash(o.atual, a.pw))) throw {msg: 'A senha atual está incorreta.'}; if (String(o.nova).length < 6) throw {msg: 'A nova senha precisa ter pelo menos 6 caracteres.'}; if (o.nova !== o.nova2) throw {msg: 'As duas senhas novas não são iguais.'}; await authSave(a.id, {pw: await mkHash(o.nova)}); toast('Senha trocada.'); }});
}
function dCodigo() {
  if (window.__SRV) { location.href = '/conta'; return; }
  const a = contaAt(); if (!a) return;
  form({title: 'Novo código de recuperação', note: 'O código antigo deixa de valer. Confirme com sua senha.', fields: [{k: 'atual', l: 'Senha', t: 'password', req: 1}], save: 'Gerar código',
    onSave: async o => { if (!(await okHash(o.atual, a.pw))) throw {msg: 'Senha incorreta.'}; const code = mkCode(); await authSave(a.id, {rc: await mkHash(normCode(code))}); AU.code = code; AU.depois = a.id; setTimeout(() => { AU.st = 'codigo'; authDraw(); }, 50); }});
}

/* ---------- aviso de Caps Lock nos campos de senha ---------- */
function capsUI(i, on) {
  const f = i.closest('.f'); if (!f) return;
  let m = f.querySelector('.caps');
  if (!m) { m = document.createElement('p'); m.className = 'caps'; m.setAttribute('role', 'status'); f.appendChild(m); }
  m.textContent = on ? '⇪ Caps Lock está ligado' : ''; m.hidden = !on;
}
for (const ev of ['keydown', 'keyup', 'mousedown']) document.addEventListener(ev, e => { const i = e.target; if (i instanceof HTMLInputElement && i.closest('.pw') && e.getModifierState) capsUI(i, e.getModifierState('CapsLock')); }, true);
document.addEventListener('focusout', e => { const i = e.target; if (i instanceof HTMLInputElement && i.closest('.pw')) { const m = i.closest('.f') && i.closest('.f').querySelector('.caps'); if (m) m.hidden = true; } }, true);

/* ---------- bancos ---------- */
const BANCOS = [['nubank', 'Nubank', '#820ad1', 'NU'], ['itau', 'Itaú', '#ec7000', 'IT'], ['bradesco', 'Bradesco', '#cc092f', 'BR'], ['santander', 'Santander', '#e10000', 'SA'], ['bb', 'Banco do Brasil', '#f4c800', 'BB'], ['caixa', 'Caixa', '#005ca9', 'CX'], ['inter', 'Inter', '#ff7a00', 'IN'], ['c6', 'C6 Bank', '#242424', 'C6'], ['xp', 'XP', '#111111', 'XP'], ['btg', 'BTG Pactual', '#0b2d5b', 'BTG'], ['picpay', 'PicPay', '#11c76f', 'PP'], ['mercadopago', 'Mercado Pago', '#00a1e4', 'MP'], ['pagbank', 'PagBank', '#0fa37f', 'PB'], ['neon', 'Neon', '#00b8d9', 'NE'], ['will', 'Will Bank', '#f5d000', 'WB'], ['safra', 'Safra', '#0b2240', 'SF'], ['sicredi', 'Sicredi', '#3fa110', 'SI'], ['sicoob', 'Sicoob', '#00796b', 'SC'], ['porto', 'Porto Bank', '#0050c8', 'PO'], ['banrisul', 'Banrisul', '#00539f', 'BA'], ['digio', 'Digio', '#0a2c5a', 'DI'], ['original', 'Banco Original', '#00a868', 'OR'], ['outro', 'Outro banco', '#64748b', '+']];
const lumi = h => { const n = parseInt(h.slice(1), 16), f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
const inkOn = h => lumi(h) > 0.33 ? '#111827' : '#ffffff';
const normT = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const bankName = k => (BANCOS.find(b => b[0] === k) || ['', ''])[1];
const sigla = n => { const w = String(n || '?').replace(/^(banco|cart[aã]o)\s+(d[oa]s?\s+)?/i, '').trim().split(/\s+/).filter(Boolean); return ((w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)) || '?').toUpperCase(); };
function bancoDe(k, c) {
  const b = c && c.banco && BANCOS.find(x => x[0] === c.banco); if (b) return b;
  const n = normT(c && c.nome), kk = normT(k);
  return BANCOS.find(x => x[0] !== 'outro' && (kk === x[0] || (n.length > 1 && (n.includes(normT(x[1])) || (n.length > 2 && normT(x[1]).startsWith(n)))))) || null;
}
function cdiHTML(k, c, cls = 'cdi') { if (c && typeof c.logo === 'string' && /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(c.logo) && c.logo.length < 120000) return `<span class="${cls} lg" aria-hidden="true"><img src="${c.logo}" alt=""></span>`; const b = bancoDe(k, c), cor = b && b[0] !== 'outro' ? b[2] : null; return `<span class="${cls}"${cor ? ` style="background:${cor};color:${inkOn(cor)}"` : ''} aria-hidden="true">${esc(cor ? b[3] : sigla(c.nome))}</span>`; }
const bkIcon = b => `<span class="bki" style="background:${b[2]};color:${inkOn(b[2])}" aria-hidden="true">${esc(b[3])}</span>`;
function novaChave(banco, usadas) { let base = banco && banco !== 'outro' ? banco : 'c' + nid(), k = base, n = 2; while (usadas.has(k)) k = base + n++; usadas.add(k); return k; }

/* ---------- assistente do primeiro acesso: quais cartões você tem ---------- */
function dWizard(manual) {
  const C = cards(), ja = new Set(Object.entries(C).map(([k, c]) => (bancoDe(k, c) || [''])[0]).filter(Boolean));
  let sel = [], passo = 1, extra = '';
  const draw1 = () => {
    if (passo === 1) {
      dlg.innerHTML = `<form id="wzf"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(22px*var(--fz))">${manual ? 'Seus cartões' : 'Bem-vindo! Quais cartões você usa?'}</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 14px;font-size:calc(15px*var(--fz))">Toque nos bancos dos seus cartões de crédito. Eles já aparecem na página Cartões. Dá para mudar depois em Configurações.</p>
<div class="bkg" role="group" aria-label="Bancos">${BANCOS.map(b => { const tem = ja.has(b[0]) && b[0] !== 'outro', on = tem || sel.includes(b[0]); return `<button type="button" data-b="${b[0]}" aria-pressed="${on}" ${tem ? 'disabled title="Já cadastrado"' : ''}>${bkIcon(b)}<span>${esc(b[1])}${tem ? '<br><small class="mut">já cadastrado</small>' : ''}</span></button>`; }).join('')}</div>
<div class="f" id="wzo" ${sel.includes('outro') ? '' : 'hidden'}><label for="wzon">Nome do outro banco</label><input id="wzon" maxlength="30" value="${esc(extra)}" placeholder="Ex.: Credicard"></div>
<p class="err" id="derr" role="alert"></p><div class="bt" style="justify-content:space-between"><button type="button" class="lnk" id="wzno">${manual ? 'Cancelar' : 'Não uso cartão de crédito'}</button><button class="btn pri" id="dok" ${sel.length ? '' : 'disabled'}>Continuar</button></div></form>`;
    } else {
      dlg.innerHTML = `<form id="wzf"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(22px*var(--fz))">Fechamento e vencimento</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 12px;font-size:calc(15px*var(--fz))">Os dois dias aparecem na fatura ou no app do banco. Se não souber agora, deixe assim e ajuste depois.</p>
<div class="wzd"><div class="wr wh"><span></span><span>Nome</span><span>Fecha dia</span><span>Vence dia</span></div>${sel.map((k, i) => { const b = BANCOS.find(x => x[0] === k), nm = k === 'outro' ? extra : b[1]; return `<div class="wr" data-k="${k}">${bkIcon(b)}<input aria-label="Nome do cartão ${i + 1}" data-c="nome" value="${esc(nm)}" maxlength="30"><input aria-label="Dia de fechamento de ${esc(nm)}" data-c="fecha" inputmode="numeric" value="3"><input aria-label="Dia de vencimento de ${esc(nm)}" data-c="vence" inputmode="numeric" value="10"></div>`; }).join('')}</div>
<p class="err" id="derr" role="alert"></p><div class="bt" style="justify-content:space-between"><button type="button" class="btn" id="wzv">Voltar</button><button class="btn pri" id="dok">Concluir</button></div></form>`;
    }
    $('#dx').onclick = () => dlg.close();
    const f = $('#wzf');
    if (passo === 1) {
      f.querySelector('.bkg').onclick = e => { const b = e.target.closest('button[data-b]'); if (!b || b.disabled) return; const k = b.dataset.b; sel = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k]; const y = dlg.scrollTop; extra = ($('#wzon') || {}).value || extra; draw1(); dlg.scrollTop = y; const nb = $(`#wzf button[data-b="${k}"]`); if (nb) nb.focus(); };
      $('#wzno').onclick = async () => { if (manual) return dlg.close(); try { await merge(R.cfg(), {onb: true, cards: {}, ui: {tour: 1}}); } catch (x) { $('#derr').textContent = failMsg(x); return; } S.wz = 1; dlg.close(); tourLater(); };
      f.onsubmit = e => { e.preventDefault(); extra = ($('#wzon') || {}).value || ''; if (sel.includes('outro') && !extra.trim()) { $('#derr').textContent = 'Escreva o nome do outro banco.'; return; } passo = 2; draw1(); };
    } else {
      $('#wzv').onclick = () => { passo = 1; draw1(); };
      f.onsubmit = async e => {
        e.preventDefault(); const rows = [...f.querySelectorAll('.wr[data-k]')], used = new Set(Object.keys(C)), novo = {}; let ord = Object.keys(C).length;
        for (const r of rows) {
          const g = c => r.querySelector(`[data-c="${c}"]`).value.trim(), nome = g('nome'), fe = +g('fecha'), ve = +g('vence');
          if (!nome) { $('#derr').textContent = 'Dê um nome a cada cartão.'; return; }
          if (![fe, ve].every(d => Number.isInteger(d) && d >= 1 && d <= 31)) { $('#derr').textContent = `Em ${nome}, os dias precisam ficar entre 1 e 31.`; return; }
          novo[novaChave(r.dataset.k, used)] = {nome, banco: r.dataset.k, fecha: fe, vence: ve, limite: 0, ord: ++ord};
        }
        const b = $('#dok'); b.disabled = true;
        try { const temCfg = !!S.cfg; await merge(R.cfg(), temCfg && S.cfg.cards && Object.keys(S.cfg.cards).length ? {onb: true, cards: novo} : {onb: true, cards: novo, ...(temCfg ? {} : {ui: {tour: 1}})}); }
        catch (x) { $('#derr').textContent = failMsg(x); b.disabled = false; return; }
        S.wz = 1; dlg.close(); toast(`Cartões cadastrados: ${Object.values(novo).map(c => c.nome).join(', ')}.`); if (!manual) tourLater();
      };
    }
  };
  draw1(); openDlg();
}
function maybeWizard() {
  if (S.wz || AU.st !== 'ok' || dlg.open || !S.ready.has('cfg') || S.cfg || !can()) return;
  S.wz = 1; setTimeout(() => { if (!S.cfg && AU.st === 'ok' && !dlg.open) dWizard(false); }, 400);
}

/* ---------- tutorial de cada página ---------- */
const TOUR = {
  inicio: [['#mes', 'Escolha o mês', 'Tudo na tela acompanha o mês escolhido aqui. Use as setas para ir e voltar.'], ['#kpis', 'Resumo do mês', 'Quanto entrou, quanto saiu e quanto sobrou. As faturas de cartão contam no mês em que vencem.'], ['.panel:has(#chw)', 'Mês a mês', 'Compare receitas e despesas dos últimos meses e veja se está sobrando ou faltando.'], ['.panel:has(#cats)', 'Para onde vai o dinheiro', 'Suas despesas por categoria, da maior para a menor.'], ['.panel:has(#venc)', 'O que vence', 'As próximas contas e faturas, em ordem de data.'], ['#novo', 'Lançar', 'Este botão registra uma despesa ou receita. Em cada página ele lança o que faz sentido ali.']],
  receitas: [['#rk', 'Resumo das receitas', 'O total que entra no mês e de onde ele vem.'], ['.panel:has(#rtab)', 'Suas receitas', 'Cada entrada do mês. Use Editar para corrigir ou Excluir para apagar.'], ['#novo', 'Nova receita', 'Salário, 13º, PLR, restituição, vendas: tudo entra por aqui.']],
  despesas: [['#dk', 'Resumo das despesas', 'O que sai no mês, quanto é de cartão, quanto sai da conta e quanto ainda falta pagar.'], ['#dsort', 'Ordenar', 'Organize por vencimento, valor ou nome. Também dá para clicar no título das colunas.'], ['.panel:has(#dtab)', 'Contas do mês', 'Cada cartão aparece numa linha só, com o total da fatura. Clique nela para ver as compras.'], ['#novo', 'Nova despesa', 'Registre um gasto. Se for no cartão, ele vai para a fatura certa sozinho.']],
  cartoes: [['#ck', 'Seus cartões', 'O total das faturas do mês e quanto do limite já foi usado.'], ['#cards .cd', 'A fatura', 'Valor, fechamento, vencimento e as compras da fatura. Marque como paga quando pagar.'], ['#cards .pxw', 'Próximas faturas', 'Clique num mês para ver a fatura dele sem sair do mês principal.'], ['#ncard', 'Novo cartão', 'Cadastre outro cartão escolhendo o banco, o dia de fechamento e o de vencimento.']],
  parcelas: [['#pk', 'Parcelamentos', 'Quanto falta pagar e quando você fica livre das parcelas.'], ['.panel:has(#p12)', 'Próximos 12 meses', 'Quanto das próximas faturas já está comprometido com parcelas.'], ['.srt:has(#psort)', 'Ordenar', 'Organize por valor, data da compra ou fim das parcelas.'], ['#pcards .panel', 'Por cartão', 'As compras parceladas de cada cartão. Clique na data para corrigir a data da compra.'], ['#novo', 'Nova compra parcelada', 'Se a compra já começou, escolha “Já estou pagando” e informe a data da compra.']],
  fixos: [['#fk', 'Assinaturas', 'Quanto vai por mês e por ano em streaming, nuvem e aplicativos.'], ['.panel:has(#fc)', 'Suas assinaturas', 'Cada uma entra sozinha todo mês. Use Editar para mudar o valor e “Pular mês” quando um mês não for cobrado.'], ['#novo', 'Nova assinatura', 'Cadastre uma assinatura nova. Salário e outras contas fixas ficam em Receitas e Despesas, com “Repetir todo mês”.']],
  orcamento: [['#okp', 'Orçamento', 'Quanto você planejou gastar e quanto já gastou no mês.'], ['#orc', 'Limites por categoria', 'A barra mostra quanto do limite já foi usado. Ela fica laranja perto do limite e vermelha quando passa.'], ['#novo', 'Novo limite', 'Defina quanto quer gastar por mês numa categoria.']],
  metas: [['#mk', 'Metas', 'Quanto você já guardou para seus objetivos.'], ['#metasl', 'Seus objetivos', 'Cada meta mostra quanto falta e quanto guardar por mês para chegar na data.'], ['#novo', 'Nova meta', 'Crie uma meta, como reserva de emergência ou viagem.']],
  investimentos: [['#crip', 'Cripto ao vivo', 'Bitcoin, Ethereum e Solana em reais, atualizados a cada minuto.'], ['#merc', 'Mercado hoje', 'Ibovespa, IFIX e Nasdaq, e logo abaixo as ações que você quer acompanhar. Os dados da B3 vêm da brapi e a Nasdaq vem da busca na web.'], ['#ikpis', 'Sua carteira', 'Quanto você investiu, quanto vale hoje e o resultado.'], ['.panel:has(#ptab)', 'Posições', 'Cada ativo com preço médio, cotação e resultado. Use Compra e Venda para registrar.']],
  insights: [['#ins', 'Insights', 'Leituras simples do seu mês: o que está bom e o que pede atenção.']],
  config: [['#cfnav', 'Assuntos', 'Escolha o que quer ajustar: conta, segurança, aparência, menu, cartões e categorias.'], ['#cfbody', 'Ajustes', 'Cada ajuste tem uma explicação curta e é salvo na hora.'], ['#ajuda', 'Tutorial', 'Este botão mostra o tutorial da página aberta sempre que precisar.']]
};
const TR = {v: null, i: 0, steps: [], back: null}, tried = new Set();
const visivel = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
function tourStart(v, auto) {
  const L = (TOUR[v] || []).filter(([s]) => visivel(document.querySelector(s)));
  if (!L.length) { if (!auto) toast('Esta página ainda não tem tutorial.'); return; }
  drawer(false); TR.v = v; TR.i = 0; TR.steps = L; TR.back = document.activeElement; $('#tour').hidden = false; tourShow();
}
function tourShow() {
  const st = TR.steps[TR.i]; if (!st) return tourEnd(true);
  const el = document.querySelector(st[0]); if (!visivel(el)) { TR.steps.splice(TR.i, 1); return tourShow(); }
  const r0 = el.getBoundingClientRect(); if (r0.top < 70 || r0.bottom > innerHeight - 20) el.scrollIntoView({block: r0.height > innerHeight * 0.6 ? 'start' : 'center'});
  $('#tst').textContent = `Passo ${TR.i + 1} de ${TR.steps.length}`; $('#tbt').textContent = st[1]; $('#ttx').textContent = st[2];
  $('#tour [data-t="ant"]').hidden = TR.i === 0; $('#tour [data-t="prox"]').textContent = TR.i === TR.steps.length - 1 ? 'Concluir' : 'Próximo';
  requestAnimationFrame(() => {
    const r = el.getBoundingClientRect(), p = 6, top = Math.max(4, r.top - p), bot = Math.min(innerHeight - 4, r.bottom + p), sp = $('#tour .tsp'), bx = $('#tour .tbx');
    Object.assign(sp.style, {top: top + 'px', left: Math.max(4, r.left - p) + 'px', width: Math.min(innerWidth - 8, r.width + 2 * p) + 'px', height: Math.max(20, bot - top) + 'px'});
    const bw = bx.offsetWidth, bh = bx.offsetHeight, left = Math.min(Math.max(12, r.left), innerWidth - bw - 12);
    let y = bot + 12; if (y + bh > innerHeight - 12) y = top - bh - 12; if (y < 12) y = innerHeight - bh - 12;
    Object.assign(bx.style, {top: y + 'px', left: left + 'px'});
    $('#tour [data-t="prox"]').focus({preventScroll: true});
  });
}
function tourEnd(visto) {
  $('#tour').hidden = true; const v = TR.v; TR.v = null;
  if (visto && v && !ui().vistos[v]) saveUI({vistos: {...ui().vistos, [v]: 1}});
  if (TR.back && TR.back.isConnected && TR.back.focus) TR.back.focus({preventScroll: true});
}
function tourLater() { setTimeout(maybeTour, 700); }
function maybeTour() {
  const v = view(), u = ui();
  if (!u.tour || u.vistos[v] || TR.v || AU.st !== 'ok' || dlg.open || tried.has(v) || S.ready.size < 7 || !S.cfg) return;
  tried.add(v); setTimeout(() => { if (view() === v && !TR.v && !dlg.open && AU.st === 'ok') tourStart(v, true); }, 500);
}
$('#tour').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t; if (t === 'sair') return tourEnd(true); if (t === 'ant') { TR.i = Math.max(0, TR.i - 1); return tourShow(); } TR.i++; tourShow(); });
$('#tour').addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); return tourEnd(true); }
  if (e.key === 'Tab') { const f = [...$$('#tour button')].filter(b => !b.hidden); const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
});
addEventListener('resize', () => { if (TR.v) tourShow(); });

/* ---------- arrastar para ordenar (ordem do menu) ---------- */
function dragList(ol, done) {
  let st = null;
  const fim = () => { if (!st) return; const {li, ph} = st; st = null; ph.replaceWith(li); li.removeAttribute('style'); li.classList.remove('drag'); document.documentElement.classList.remove('dragging'); done([...ol.children].map(x => x.dataset.v), li.dataset.v); };
  ol.addEventListener('pointerdown', e => {
    const g = e.target.closest('.grip'); if (!g || e.button > 0) return; e.preventDefault();
    const li = g.closest('li'), r = li.getBoundingClientRect(), ph = document.createElement('li');
    ph.className = 'drop'; ph.style.height = r.height + 'px'; ph.setAttribute('aria-hidden', 'true');
    st = {li, ph, dy: e.clientY - r.top}; g.setPointerCapture(e.pointerId);
    li.after(ph); li.classList.add('drag'); Object.assign(li.style, {position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', zIndex: 60});
    document.documentElement.classList.add('dragging');
  });
  ol.addEventListener('pointermove', e => {
    if (!st) return; st.li.style.top = (e.clientY - st.dy) + 'px';
    if (e.clientY < 80) scrollBy(0, -10); else if (e.clientY > innerHeight - 50) scrollBy(0, 10);
    for (const s of [...ol.children]) { if (s === st.li || s === st.ph) continue; const b = s.getBoundingClientRect(); if (e.clientY < b.top + b.height / 2) { if (s.previousElementSibling !== st.ph) s.before(st.ph); return; } }
    if (ol.lastElementChild !== st.ph) ol.append(st.ph);
  });
  ol.addEventListener('pointerup', fim); ol.addEventListener('pointercancel', fim);
  ol.addEventListener('keydown', e => {
    const g = e.target.closest('.grip'), d = {ArrowUp: -1, ArrowDown: 1}[e.key]; if (!g || !d) return; e.preventDefault();
    const li = g.closest('li'), o = [...ol.children], i = o.indexOf(li), j = i + d; if (j < 0 || j >= o.length) return;
    if (d < 0) o[j].before(li); else o[j].after(li); g.focus(); done([...ol.children].map(x => x.dataset.v), li.dataset.v, true);
  });
}
dragList($('#cford'), (ord, v, kb) => {
  const n = ord.indexOf(v) + 1; $('#cford-live').textContent = `${NAVI[v][1]} na posição ${n} de ${ord.length}.`;
  S.ordFoco = kb ? v : null; saveUI({ord});
});

/* ---------- configurações: seções ---------- */
function rConfigSec() {
  const sec = S.cfs || load('cfs') || 'conta';
  for (const b of $$('#cfnav button')) b.setAttribute('aria-current', b.dataset.sec === sec);
  for (const p of $$('#cfbody .cfs')) p.hidden = p.dataset.sec !== sec;
}

/* ---------- importar arquivo (CSV de fatura ou extrato), sempre com a opção de lançar à mão ---------- */
function csvRows(txt) {
  const first = txt.split(/\r?\n/).find(l => l.trim()) || '', del = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : (first.includes('\t') ? '\t' : ',');
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"' && txt[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === del) { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; row.push(cur); if (row.some(c => c.trim())) rows.push(row.map(c => c.trim())); row = []; cur = ''; } else cur += ch;
  }
  row.push(cur); if (row.some(c => c.trim())) rows.push(row.map(c => c.trim()));
  return rows;
}
function csvValor(s) {
  s = String(s || '').replace(/R\$|\s|\u00a0/g, ''); if (!s) return NaN;
  const neg = /^-|^\(.*\)$|-$/.test(s) || /^−/.test(s); s = s.replace(/[()−+-]/g, '');
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const v = parseFloat(s); return Number.isFinite(v) ? (neg ? -v : v) : NaN;
}
function csvData(s) {
  s = String(s || '').trim(); let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[1]}-${m[2]}-${m[3]}` : '';
}
const PARC_RE = /(?:parc(?:ela)?\.?\s*)?(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\b/i;
function csvParcela(col, desc) {
  let m = String(col || '').match(/(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i);
  if (!m) { const d = String(desc || ''); m = d.match(/parc(?:ela)?\.?\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i) || d.match(/(\d{2})de(\d{2})\b/i) || d.match(/\s-\s(\d{1,2})\/(\d{1,2})\s*$/); }
  if (!m) return null; const k = +m[1], n = +m[2]; return n >= 2 && n <= 48 && k >= 1 && k <= n ? {k, n} : null;
}
function csvDesc(d) {
  d = String(d || '').replace(/\s*-?\s*parc(?:ela)?\.?\s*\d{1,2}\s*(?:\/|de)\s*\d{1,2}/i, '').replace(/\*?\d{2}de\d{2}\b/i, '').replace(/\s+/g, ' ').replace(/\s*-\s*$/, '').trim();
  if (d && d === d.toUpperCase() && /[A-Z]/.test(d)) d = d.toLowerCase().replace(/(^|[\s*/.-])([a-zà-ú])/g, (a, b, c) => b + c.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, w => w.toLowerCase());
  return d.slice(0, 80) || 'Sem descrição';
}
const CATK = [[/posto|shell|ipiranga|combust|estacion|ped[aá]gio|sem ?parar|veloe|conectcar/i, 'Carro'], [/\buber\b|99 ?(app|pop|taxi)|metr[oô]|bilhete|cabify/i, 'Transporte'], [/ifood|rappi|restaur|lanchon|padaria|burger|pizza|mc ?donald|outback|coco bambu|starbucks|cafe|caf[eé]/i, 'Restaurantes e delivery'], [/supermerc|mercado(?! ?(livre|pago))|carrefour|p[aã]o de a[cç]|assa[ií]|atacad|hortifruti|extra hiper/i, 'Mercado'], [/farm|drogaria|droga ?raia|drogasil|pague menos/i, 'Farmácia'], [/netflix|spotify|disney|hbo|\bmax\b|prime video|apple\.com|icloud|youtube|deezer|chatgpt|openai|anthropic|claude|paramount|globoplay/i, 'Assinaturas'], [/academia|smart ?fit|bluefit|gympass|wellhub|panobianco/i, 'Academia e esporte'], [/centauro|netshoes|decathlon|asics|nike|adidas|olympikus|mizuno|esportes/i, 'Corrida'], [/renner|riachuelo|c ?& ?a\b|zara|shein|hering|marisa/i, 'Roupas e calçados'], [/magalu|magazine|kabum|americanas|mercado ?livre|amazon|shopee|aliexpress|casas bahia|ponto frio/i, 'Compras'], [/\bclaro\b|\bvivo\b|\btim\b|internet|telefon/i, 'Celular e internet'], [/seguro|generali|sulam[eé]rica|mapfre|bradesco aut/i, 'Seguros'], [/\biof\b|anuidade|tarifa|juros|multa/i, 'Impostos e taxas'], [/hotel|airbnb|booking|latam|\bgol\b|decolar|123 ?milhas/i, 'Viagens'], [/petz|cobasi|\bpet\b/i, 'Pets'], [/escola|faculdade|curso|udemy|alura|universidade/i, 'Educação'], [/hospital|cl[ií]nica|laborat|m[eé]dic|dentista|unimed|amil/i, 'Saúde']];
const CATRK = [[/sal[aá]rio|folha|proventos/i, 'Salário'], [/rendimento|juros|cdb|tesouro/i, 'Rendimentos'], [/dividend|jcp/i, 'Dividendos e juros'], [/reembolso|estorno/i, 'Reembolso']];
function catGuess(desc, t) { const L = cats(t), hit = (t === 'r' ? CATRK : CATK).find(([re, c]) => re.test(desc) && L.includes(c)); return hit ? hit[1] : t === 'r' ? (L.includes('Outras receitas') ? 'Outras receitas' : L[0]) : (L.includes('Outras despesas') ? 'Outras despesas' : L[0]); }
function lerArquivo(txt, dest, M) {
  const rows = csvRows(txt); if (rows.length < 2) throw {msg: 'O arquivo não tem linhas de lançamento.'};
  const hi = rows.findIndex(r => r.some(c => /data|date/i.test(c)) && r.some(c => /valor|amount|value|d[eé]bito|cr[eé]dito/i.test(c)));
  if (hi < 0) throw {msg: 'Não encontrei as colunas de data e valor. O arquivo precisa ser um CSV exportado do banco.'};
  const H = rows[hi].map(c => normT(c)), col = re => H.findIndex(h => re.test(h));
  const cD = col(/^data|^date/), cDe = [/estabelecimento/, /descri/, /^title|titulo/, /historico/, /lancamento/, /memo|detalhe/].map(col).find(i => i >= 0) ?? -1, cV = col(/^valor|amount|^value/), cP = col(/parcela/), cDeb = col(/debito/), cCre = col(/credito/);
  if (cD < 0 || (cV < 0 && cDeb < 0 && cCre < 0)) throw {msg: 'Não encontrei as colunas de data e valor.'};
  const C = cards(), card = C[dest], out = [], fat = card ? ((mm(M).fat[dest] || {}).items || []) : [], usados = new Set();
  for (const r of rows.slice(hi + 1)) {
    const d = csvData(r[cD]); if (!d) continue;
    const raw = r[cDe >= 0 ? cDe : 1] || '', v0 = cV >= 0 ? csvValor(r[cV]) : (csvValor(r[cCre]) || 0) - (csvValor(r[cDeb]) || 0); if (!Number.isFinite(v0) || !v0) continue;
    const p = csvParcela(cP >= 0 ? r[cP] : '', raw), desc = csvDesc(raw), x = {d, desc, raw, n: p ? p.n : 1, k: p ? p.k : 1};
    if (card) {
      if (v0 < 0) { x.tipo = 'fora'; x.v = -v0; x.motivo = /pagamento/i.test(raw) ? 'pagamento da fatura' : 'estorno ou crédito'; out.push(x); continue; }
      x.t = 'd'; x.v = r2(v0); x.cat = catGuess(raw, 'd');
      const parc = p ? `${p.k}/${p.n}` : null, dup = fat.filter(y => !usados.has(y) && Math.abs(y.val - x.v) <= 0.02 && (parc ? y.parc === parc : !y.parc)).sort((a, b) => Math.abs(a.val - x.v) - Math.abs(b.val - x.v))[0]; if (dup) usados.add(dup);
      x.tipo = dup ? 'dup' : 'novo'; if (dup) x.motivo = `já está como “${dup.desc}”`;
    } else {
      x.t = v0 < 0 ? 'd' : 'r'; x.v = r2(Math.abs(v0)); x.n = 1; x.k = 1; x.cat = catGuess(raw, x.t);
      const dup = logOf(mOf(d)).find(y => y.t === x.t && !C[y.pg] && Math.abs(y.v - x.v) <= 0.02 && Math.abs(Date.parse(y.d) - Date.parse(d)) <= 864e5 * 2);
      x.tipo = dup ? 'dup' : 'novo'; if (dup) x.motivo = `já está como “${dup.desc}”`;
    }
    out.push(x);
  }
  if (!out.length) throw {msg: 'Não encontrei lançamentos com data e valor no arquivo.'};
  return out;
}
dlg.addEventListener('close', () => dlg.classList.remove('wide'));
function dImpArq(pre = {}) {
  const C = cards(), ks = Object.keys(C);
  let dest = pre.pg && (C[pre.pg] || pre.pg === 'conta') ? pre.pg : ks[0] || 'conta', M = S.mes, L = null, nome = '';
  const meses = Array.from({length: 5}, (_, j) => S.mes - 2 + j);
  const draw1 = () => {
    if (!L) {
      dlg.innerHTML = `<form id="imf"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(22px*var(--fz))">Importar ou lançar à mão</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 4px;font-size:calc(15px*var(--fz))">No app ou site do banco, exporte a fatura ou o extrato em CSV e escolha o arquivo aqui. Você confere tudo antes de entrar.</p>
<div class="f"><label for="imd">Para onde vão os lançamentos</label><select id="imd">${ks.map(k => `<option value="${esc(k)}" ${k === dest ? 'selected' : ''}>Fatura do ${esc(C[k].nome)}</option>`).join('')}<option value="conta" ${dest === 'conta' ? 'selected' : ''}>Conta ou Pix (extrato do banco)</option></select></div>
<div class="f" id="imfw" ${C[dest] ? '' : 'hidden'}><label for="imm">Fatura de</label><select id="imm">${meses.map(i => `<option value="${i}" ${i === M ? 'selected' : ''}>${cap1(ml(i))}</option>`).join('')}</select></div>
<div class="f"><label for="imq">Arquivo CSV</label><input type="file" id="imq" accept=".csv,.txt,text/csv"></div>
<p class="hint">PDF ainda não é lido aqui. Se só tiver o PDF, use “Lançar à mão”.</p>
<p class="err" id="derr" role="alert"></p><div class="bt" style="justify-content:space-between"><button type="button" class="btn" id="imman">${ico('plus')}Lançar à mão</button><button class="btn pri" id="dok">Ler arquivo</button></div></form>`;
      $('#imd').onchange = e => { dest = e.target.value; $('#imfw').hidden = !C[dest]; };
      $('#imm').onchange = e => { M = +e.target.value; };
      $('#imman').onclick = () => { dlg.close(); setTimeout(() => dest === 'conta' ? dLanc(null, 'd') : dLanc(null, 'd', {cartao: 1, pg: dest}), 60); };
      $('#imf').onsubmit = async e => {
        e.preventDefault(); const f = $('#imq').files[0]; if (!f) { $('#derr').textContent = 'Escolha o arquivo CSV.'; return; }
        if (/\.pdf$/i.test(f.name)) { $('#derr').textContent = 'PDF ainda não é lido aqui. Exporte em CSV ou use “Lançar à mão”.'; return; }
        try { const buf = await f.arrayBuffer(); let txt = new TextDecoder('utf-8').decode(buf); if (txt.includes('\uFFFD')) txt = new TextDecoder('iso-8859-1').decode(buf); L = lerArquivo(txt, dest, M); nome = f.name; for (const x of L) x.on = x.tipo === 'novo'; draw1(); }
        catch (x) { $('#derr').textContent = x && x.msg ? x.msg : 'Não consegui ler esse arquivo.'; }
      };
    } else {
      const novos = L.filter(x => x.tipo === 'novo').length, dups = L.filter(x => x.tipo === 'dup').length, fora = L.filter(x => x.tipo === 'fora').length, sel = L.filter(x => x.on), tot = r2(sel.reduce((s, x) => s + (x.t === 'r' ? 0 : x.v), 0)), totR = r2(sel.reduce((s, x) => s + (x.t === 'r' ? x.v : 0), 0));
      const opts = t => cats(t).map(c => [c, c]);
      dlg.classList.add('wide'); dlg.innerHTML = `<form id="imf"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(22px*var(--fz))">Confira antes de importar</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 10px;font-size:calc(15px*var(--fz))"><span translate="no">${esc(nome)}</span> · <span>${C[dest] ? `Fatura do ${esc(C[dest].nome)} de ${ml(M)}` : 'Conta ou Pix (extrato)'}</span><br><span>${novos} ${novos === 1 ? 'lançamento novo.' : 'lançamentos novos.'}</span>${dups ? ` <span>${dups} ${dups === 1 ? 'já estava no sistema e fica desmarcado.' : 'já estavam no sistema e ficam desmarcados.'}</span>` : ''}${fora ? ` <span>${fora} ${fora === 1 ? 'pagamento ou estorno fica de fora.' : 'pagamentos ou estornos ficam de fora.'}</span>` : ''}</p>
<div class="tw" style="max-height:52vh;overflow:auto"><table class="stack imt"><thead><tr><th><span class="sr">Importar</span></th><th>Data</th><th>Descrição</th><th>Categoria</th><th class="num">Valor</th></tr></thead><tbody>${L.map((x, i) => x.tipo === 'fora' ? `<tr class="off"><td></td><td>${dmy(x.d)}</td><td>${esc(x.desc)}<br><small class="mut">${esc(x.motivo)}</small></td><td>—</td><td class="num">${money(x.v)}</td></tr>` : `<tr class="${x.on ? '' : 'off'}"><td><input type="checkbox" data-i="${i}" ${x.on ? 'checked' : ''} aria-label="Importar ${esc(x.desc)}"></td><td>${dmy(x.d)}</td><td>${esc(x.desc)}${x.n > 1 ? ` <span class="tag">${x.k}/${x.n}</span>` : ''}${x.t === 'r' ? ' <span class="tag">receita</span>' : ''}${x.motivo ? `<br><small class="mut">${esc(x.motivo)}</small>` : ''}</td><td><select data-c="${i}" aria-label="Categoria de ${esc(x.desc)}">${optsHTML(opts(x.t), x.cat)}</select></td><td class="num ${x.t === 'r' ? 'pos' : ''}">${money(x.v)}</td></tr>`).join('')}</tbody></table></div>
<p style="margin-top:10px;font-size:calc(15px*var(--fz))"><span>${sel.length} ${sel.length === 1 ? 'lançamento marcado.' : 'lançamentos marcados.'}</span>${tot ? ` <span>Despesas: ${money(tot)}.</span>` : ''}${totR ? ` <span>Receitas: ${money(totR)}.</span>` : ''}</p>
<p class="err" id="derr" role="alert"></p><div class="bt" style="justify-content:space-between"><button type="button" class="btn" id="imv">Voltar</button><button class="btn pri" id="dok" ${sel.length ? '' : 'disabled'}>Importar ${sel.length}</button></div></form>`;
      $('#imv').onclick = () => { L = null; draw1(); };
      $('#imf').onchange = e => { const c = e.target.closest('[data-i]'), s = e.target.closest('[data-c]'); if (c) { L[+c.dataset.i].on = c.checked; const y = dlg.scrollTop, t = dlg.querySelector('.tw').scrollTop; draw1(); dlg.scrollTop = y; dlg.querySelector('.tw').scrollTop = t; const n = $(`#imf [data-i="${c.dataset.i}"]`); if (n) n.focus(); } if (s) L[+s.dataset.c].cat = s.value; };
      $('#imf').onsubmit = async e => {
        e.preventDefault(); const b = $('#dok'); b.disabled = true; b.textContent = 'Importando…';
        const card = C[dest], feitos = [];
        try {
          for (const x of L.filter(y => y.on && y.tipo !== 'fora')) {
            let d = x.d, est = null, p0 = null;
            if (card) { const f = M - (x.k - 1); if (dueOf(x.d, card) !== f) { d = estData(f, card); est = 1; } if (x.k > 1) p0 = x.k; }
            const en = {id: nid(), t: x.t, desc: x.desc, v: r2(x.v * x.n), d, cat: x.cat, pg: card ? dest : 'conta', n: x.n, p0, est, c: Date.now()};
            await putEntry(en); feitos.push(en);
          }
        } catch (x) { $('#derr').textContent = failMsg(x); b.disabled = false; b.textContent = 'Tentar de novo'; if (!feitos.length) return; }
        dlg.close(); toast(`${feitos.length} ${feitos.length === 1 ? 'lançamento importado' : 'lançamentos importados'}.`, async () => { for (const en of feitos) await merge(R.col('lanc').doc(en.d.slice(0, 7)), {items: {[en.id]: null}}); });
      };
    }
    $('#dx').onclick = () => dlg.close();
  };
  draw1(); openDlg();
}

/* logo do cartão: a imagem escolhida vira um PNG pequeno guardado junto com o cartão */
async function logoArq(f) {
  if (!f || !/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(f.type)) throw {msg: 'Escolha uma imagem PNG, JPG, WebP ou SVG.'};
  if (f.size > 5e6) throw {msg: 'A imagem passa de 5 MB. Escolha uma menor.'};
  const url = URL.createObjectURL(f);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no({msg: 'Não consegui abrir essa imagem.'}); i.src = url; });
    const W = 132, H = 90, w0 = im.naturalWidth || W, h0 = im.naturalHeight || H, sc = Math.min(W / w0, H / h0, 4), w = Math.max(1, Math.round(w0 * sc)), h = Math.max(1, Math.round(h0 * sc));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h);
    let out = cv.toDataURL('image/png'); if (out.length > 60000) out = cv.toDataURL('image/webp', .9);
    if (out.length > 90000) throw {msg: 'A imagem ficou grande demais. Tente um arquivo mais simples.'};
    return out;
  } finally { URL.revokeObjectURL(url); }
}
function pedirLogo(k) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
  inp.onchange = async () => { const c = cards()[k]; if (!c) return; try { const logo = await logoArq(inp.files[0]); const antes = c.logo || null; await saveCards({[k]: {...c, logo}}); toast(`Logo do ${c.nome} aplicado.`, () => saveCards({[k]: {...cards()[k], logo: antes}})); } catch (x) { toast(x && x.msg ? x.msg : failMsg(x)); } };
  inp.click();
}

/* ---------- iniciais e foto da conta (topo do menu e Configurações) ---------- */
const iniciais = n => { const w = String(n || '').trim().split(/\s+/).filter(x => x && !/^(d[aeo]s?|e)$/i.test(x)); if (!w.length) return '?'; return ((w[0][0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const fotoOk = f => typeof f === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f) && f.length < 120000;
const avHTML = a => a && fotoOk(a.foto) ? `<img src="${a.foto}" alt="">` : esc(a ? iniciais(a.nome) : 'R$');
let logoKey = null;
function logoSync() {
  const a = AU.st === 'ok' || AU.st === 'lock' ? contaAt() : null, k = a ? a.id + '|' + a.nome + '|' + (a.foto || '').length : '';
  if (k === logoKey) return; logoKey = k;
  const el = $('#side .logo'); el.innerHTML = avHTML(a); el.title = a ? a.nome : '';
}
async function fotoArq(f) {
  if (!f || !/^image\/(png|jpeg|webp|gif|heic|heif)$/.test(f.type)) throw {msg: 'Escolha uma foto em JPG, PNG ou WebP.'};
  if (f.size > 15e6) throw {msg: 'A foto passa de 15 MB. Escolha uma menor.'};
  const url = URL.createObjectURL(f);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no({msg: 'Não consegui abrir essa foto.'}); i.src = url; });
    const S0 = Math.min(im.naturalWidth, im.naturalHeight), N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, (im.naturalWidth - S0) / 2, (im.naturalHeight - S0) / 2, S0, S0, 0, 0, N, N);
    let out = cv.toDataURL('image/jpeg', .85); if (out.length > 60000) out = cv.toDataURL('image/jpeg', .6);
    return out;
  } finally { URL.revokeObjectURL(url); }
}
function pedirFoto() {
  const a = contaAt(); if (!a) return;
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/jpeg,image/png,image/webp';
  inp.onchange = async () => { try { const foto = await fotoArq(inp.files[0]), antes = a.foto || null; await authSave(a.id, {foto}); logoKey = null; draw(); toast('Foto aplicada.', async () => { await authSave(a.id, {foto: antes}); logoKey = null; draw(); }); } catch (x) { toast(x && x.msg ? x.msg : failMsg(x)); } };
  inp.click();
}
async function tirarFoto() {
  const a = contaAt(); if (!a || !a.foto) return; const antes = a.foto;
  try { await authSave(a.id, {foto: null}); logoKey = null; draw(); toast('Foto removida.', async () => { await authSave(a.id, {foto: antes}); logoKey = null; draw(); }); } catch (x) { toast(failMsg(x)); }
}

/* ---------- gráficos com opções (Visão geral, Cartões, Parcelamentos) ---------- */
const SER = n => `var(--s${(n % 8) + 1})`;
const grOpt = (k, def) => { const g = ui().gr || {}; return g[k] != null ? g[k] : def; };
function grSet(k, v) { const g = {...(ui().gr || {}), [k]: v}; saveUI({gr: g}); draw(); }
/* desenha um gráfico de colunas/linhas em SVG; cats: [{i, fut, sel}], series: [{nome, cor, v: []}] */
function svgChart(svg, wrap, o) {
  const W = Math.max(280, wrap.clientWidth || 640), H = Math.round((o.H || (W < 560 ? 230 : 280)) * (W < 560 ? 1 : altG())), n = o.cats.length, step = W < 560 && n > 8 ? 2 : 1;
  const tipo = o.tipo, S2 = o.series, vals = S2.flatMap(s => s.v);
  let lo = 0, hi = 1000;
  if (tipo === 'stacked') hi = Math.max(1000, ...o.cats.map((_, k) => S2.reduce((a, s) => a + Math.max(0, s.v[k] || 0), 0)));
  else { hi = Math.max(tipo === 'diverging' ? 100 : 1000, ...vals); lo = Math.min(0, ...vals); }
  const st = nice(Math.max(hi - lo, 1) / 3.2), top = Math.ceil(hi / st) * st, bot = lo < 0 ? Math.floor(lo / st) * st : 0;
  const L = 48, Rr = 6, T = o.topLbl ? 46 : 14, B = 28, cw = (W - L - Rr) / n, y = v => T + (H - T - B) * (top - v) / (top - bot || 1);
  let g = '';
  for (let v = bot; v <= top + 1e-9; v += st) g += `<line x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" style="stroke:var(--line)"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" style="fill:var(--mut)">${kfmt(v)}</text>`;
  o.cats.forEach((c, k) => { if (c.sel) g += `<rect x="${L + cw * k + 2}" y="${T - 8}" width="${cw - 4}" height="${H - T - B + 8}" rx="8" style="fill:var(--soft)"/>`; });
  const ns = S2.length, grp = tipo === 'grouped' ? ns : 1, bw = Math.max(4, Math.min(tipo === 'grouped' ? 18 : 30, (cw * .62 - 2 * (grp - 1)) / grp));
  o.cats.forEach((c, k) => {
    const cx = L + cw * k + cw / 2, op = c.fut ? .45 : 1;
    if (tipo === 'grouped') S2.forEach((s, m) => { const v = s.v[k] || 0, x0 = cx - (grp * bw + 2 * (grp - 1)) / 2 + m * (bw + 2); if (v) g += `<rect x="${x0}" y="${Math.min(y(v), y(0))}" width="${bw}" height="${Math.max(1, Math.abs(y(0) - y(v)))}" rx="3" style="fill:${s.cor}" opacity="${op}"/>`; });
    if (tipo === 'diverging') { const s = S2[0], v = s.v[k] || 0; if (v) g += `<rect x="${cx - bw / 2}" y="${Math.min(y(v), y(0))}" width="${bw}" height="${Math.max(1, Math.abs(y(0) - y(v)))}" rx="3" style="fill:var(--${v < 0 ? 'neg' : 'acc'})" opacity="${op}"/>`; }
    if (tipo === 'stacked') { let acc = 0; const segs = S2.map(s => Math.max(0, s.v[k] || 0)); const last = segs.reduce((p, v, m) => v > 0 ? m : p, -1); segs.forEach((v, m) => { if (!v) return; const y1 = y(acc + v), y0 = y(acc), h = Math.max(1, y0 - y1 - (acc > 0 ? 2 : 0)); g += `<rect x="${cx - bw / 2}" y="${y1}" width="${bw}" height="${h}" rx="${m === last ? 3 : 0}" style="fill:${S2[m].cor}" opacity="${op}"/>`; acc += v; }); }
    const si = o.cats.findIndex(q => q.sel);
    if ((k % step === 0 && (step === 1 || si < 0 || Math.abs(k - si) !== 1)) || c.sel) g += `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="${c.sel ? 800 : 500}" style="fill:var(--${c.sel ? 'ink' : 'mut'})">${mc(c.i)}</text>`;
  });
  if (tipo === 'lines' || tipo === 'area') S2.forEach(s => {
    const pts = o.cats.map((c, k) => [L + cw * k + cw / 2, y(s.v[k] || 0), c.fut]);
    if (tipo === 'area') g += `<path d="M${pts[0][0]},${y(0)} ${pts.map(p => `L${p[0]},${p[1]}`).join(' ')} L${pts[pts.length - 1][0]},${y(0)} Z" style="fill:${s.cor}" opacity=".16"/>`;
    const cut = o.cats.findIndex(c => c.fut), a = cut < 0 ? pts : pts.slice(0, cut + 1), b = cut < 0 ? [] : pts.slice(Math.max(0, cut));
    if (a.length > 1) g += `<polyline points="${a.map(p => p[0] + ',' + p[1]).join(' ')}" fill="none" style="stroke:${s.cor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (b.length > 1) g += `<polyline points="${b.map(p => p[0] + ',' + p[1]).join(' ')}" fill="none" style="stroke:${s.cor}" stroke-width="2" stroke-dasharray="5 4" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (const p of pts) g += `<circle cx="${p[0]}" cy="${p[1]}" r="4" style="fill:${s.cor};stroke:var(--card)" stroke-width="2" opacity="${p[2] ? .55 : 1}"/>`;
  });
  g += `<line x1="${L}" x2="${W - Rr}" y1="${y(0)}" y2="${y(0)}" style="stroke:var(--mut)" stroke-width="1"/>`;
  if (o.topLbl) { const k = o.cats.findIndex(c => c.sel); if (k >= 0) { const tx = Math.min(Math.max(L + cw * k + cw / 2, L + 46), W - Rr - 46); o.topLbl(k).forEach(([t, cor], m) => { g += `<text x="${tx}" y="${15 + 17 * m}" text-anchor="middle" font-size="13" font-weight="700" style="fill:var(--${cor})">${esc(t)}</text>`; }); } }
  o.cats.forEach((c, k) => { const tip = [cap1(ml(c.i)) + (c.fut ? ' (previsão)' : ''), ...S2.map(s => `${s.nome}: ${money(s.v[k] || 0)}`), ...(o.tipExtra ? [o.tipExtra(k)] : [])].filter(Boolean).join('\n'); g += `<rect x="${L + cw * k}" y="${T - 8}" width="${cw}" height="${H - T - B + 8}" fill="transparent"><title>${esc(tip)}</title></rect>`; });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('height', H); svg.innerHTML = g;
}
const legHTML = S2 => S2.length < 2 ? '' : S2.map(s => `<span><i class="sw" style="background:${s.cor}"></i>${esc(s.nome)}</span>`).join('');
const segHTML = (k, ops, v) => `<div class="seg2 grs" role="group" aria-label="Tipo de gráfico" data-gr="${k}">${ops.map(([a, b]) => `<button type="button" data-v="${a}" aria-pressed="${a === v}">${esc(b)}</button>`).join('')}</div>`;
const perHTML = (k, ops, v) => `<label class="srt grp"><span class="sr">Período</span><select data-grp="${k}" aria-label="Período">${ops.map(n => `<option value="${n}" ${+v === n ? 'selected' : ''}>${n} meses</option>`).join('')}</select></label>`;

/* Visão geral: receitas e despesas por mês */
function drawChart() {
  const svg = $('#ch'); if ($('#inicio').hidden) return;
  const tp = grOpt('ov', 'barras'), w = $('#chw'), n = (w.clientWidth || 640) < 560 ? 7 : 12, i0 = S.mes - (n - 3), now = mOf(hoje());
  $('#chopt').innerHTML = segHTML('ov', [['barras', 'Barras'], ['linhas', 'Linhas'], ['saldo', 'Saldo']], tp);
  const D = Array.from({length: n}, (_, k) => mm(i0 + k)), cats = D.map(x => ({i: x.i, fut: x.i > now, sel: x.i === S.mes}));
  const sr = tp === 'saldo' ? [{nome: 'Saldo', cor: 'var(--acc)', v: D.map(x => x.saldo)}] : [{nome: 'Receitas', cor: 'var(--acc)', v: D.map(x => x.receitas)}, {nome: 'Despesas', cor: 'var(--neg)', v: D.map(x => x.despesas)}];
  $('#chleg').innerHTML = tp === 'linhas' ? legHTML(sr) : '';
  $('#chleg').hidden = tp !== 'linhas';
  svgChart(svg, w, {cats, series: sr, tipo: tp === 'saldo' ? 'diverging' : tp === 'linhas' ? 'lines' : 'grouped', topLbl: k => tp === 'saldo' ? [[(D[k].saldo < 0 ? '−' : '+') + kfmt(Math.abs(D[k].saldo)), D[k].saldo < 0 ? 'neg' : 'acct']] : [['+' + kfmt(D[k].receitas), 'acct'], ['−' + kfmt(D[k].despesas), 'neg']]});
  svg.setAttribute('aria-label', tp === 'saldo' ? 'Gráfico do saldo por mês' : 'Gráfico de receitas e despesas por mês');
}
/* Visão geral: despesas por categoria, em lista ou proporção */
function rCatsOpt(M) {
  const tp = grOpt('cat', 'lista'); $('#catopt').innerHTML = segHTML('cat', [['lista', 'Lista'], ['proporcao', 'Proporção']], tp);
  if (tp === 'lista') return rCats(M);
  const rows = Object.entries(M.cat).filter(([, v]) => v > .004).sort((a, b) => b[1] - a[1]), el = $('#cats');
  if (!rows.length) { el.innerHTML = '<p class="empty">Nenhuma despesa neste mês.</p>'; return; }
  const tot = rows.reduce((s, r) => s + r[1], 0), top = rows.slice(0, 5), resto = rows.slice(5).reduce((s, r) => s + r[1], 0), P = [...top.map(([c, v], k) => ({c, v, cor: SER(k)})), ...(resto > .004 ? [{c: 'Outras categorias', v: resto, cor: 'var(--s0)'}] : [])];
  el.innerHTML = `<div class="segb" role="img" aria-label="Proporção das despesas por categoria">${P.map(p => { const pc = p.v / tot * 100; return `<i style="flex-grow:${p.v};background:${p.cor}" title="${esc(p.c)}: ${money(p.v)} (${pc.toFixed(0)}%)">${pc >= 12 ? `<span>${pc.toFixed(0)}%</span>` : ''}</i>`; }).join('')}</div><ul class="segl">${P.map(p => `<li><i class="sw" style="background:${p.cor}"></i><span>${esc(p.c)}</span><b>${money(p.v)}</b><small>${(p.v / tot * 100).toFixed(0)}%</small></li>`).join('')}</ul>`;
}
/* Cartões: faturas por mês */
function rCartChart() {
  const C = cards(), ks = Object.keys(C), pan = $('#cgp'); pan.hidden = !ks.length; if (!ks.length || $('#cartoes').hidden) return;
  const tp0 = grOpt('ct', ks.length > 1 ? 'empilhado' : 'total'), tp = ks.length < 2 && tp0 !== 'linhas' ? 'total' : tp0, per = +grOpt('ctp', 12), now = mOf(hoje());
  $('#cgopt').innerHTML = segHTML('ct', ks.length > 1 ? [['empilhado', 'Empilhado'], ['agrupado', 'Lado a lado'], ['linhas', 'Linhas'], ['total', 'Total']] : [['total', 'Barras'], ['linhas', 'Linhas']], tp) + perHTML('ctp', [6, 12], per);
  const i0 = S.mes - (per === 6 ? 2 : 5), cats = Array.from({length: per}, (_, k) => ({i: i0 + k, fut: i0 + k > now, sel: i0 + k === S.mes})), D = cats.map(c => mm(c.i));
  const sr = tp === 'total' ? [{nome: 'Total das faturas', cor: 'var(--acc)', v: D.map(x => x.faturas)}] : ks.map((k, n) => ({nome: C[k].nome, cor: SER(n), v: D.map(x => (x.fat[k] || {}).total || 0)}));
  $('#cgleg').innerHTML = legHTML(sr); $('#cgleg').hidden = sr.length < 2;
  svgChart($('#cgr'), $('#cgw'), {cats, series: sr, tipo: tp === 'empilhado' ? 'stacked' : tp === 'agrupado' ? 'grouped' : tp === 'linhas' ? 'lines' : 'grouped', tipExtra: k => sr.length > 1 ? `Total: ${money(D[k].faturas)}` : ''});
}
/* Parcelamentos: parcelas a pagar nos próximos meses */
function rParcChart(P, sk, nomeDe) {
  const tp0 = grOpt('pc', 'cartao'), per = +grOpt('pcp', 12), i = S.mes, tp = tp0 === 'cartao' && sk.length < 2 ? 'total' : tp0;
  $('#pcopt').innerHTML = segHTML('pc', [['cartao', 'Por cartão'], ['total', 'Total'], ['restante', 'Quanto falta']], tp0) + perHTML('pcp', [6, 12, 24], per);
  const cats = Array.from({length: per}, (_, k) => ({i: i + k, fut: false, sel: k === 0})), ks = Object.keys(cards());
  const por = cats.map(c => { const p = {}; for (const q of P) { const v = parcInfo(q.e, c.i).atual; if (v) p[q.e.pg] = r2((p[q.e.pg] || 0) + v); } return p; }), tot = por.map(p => r2(Object.values(p).reduce((s, v) => s + v, 0)));
  let sr, tipo;
  if (tp === 'restante') { sr = [{nome: 'Falta pagar', cor: 'var(--neg)', v: cats.map(c => r2(P.reduce((s, q) => s + (parcInfo(q.e, c.i).last >= c.i ? parcInfo(q.e, c.i).falta : 0), 0)))}]; tipo = 'area'; }
  else if (tp === 'cartao') { sr = sk.map(k => ({nome: nomeDe(k), cor: SER(ks.indexOf(k)), v: por.map(p => p[k] || 0)})); tipo = 'stacked'; }
  else { sr = [{nome: 'Parcelas', cor: 'var(--acc)', v: tot}]; tipo = 'grouped'; }
  $('#pleg').innerHTML = legHTML(sr); $('#pleg').hidden = sr.length < 2;
  svgChart($('#p12'), $('#p12w'), {cats, series: sr, tipo, H: ($('#p12w').clientWidth || 600) < 560 ? 210 : 240, tipExtra: k => tp === 'cartao' && sr.length > 1 ? `Total: ${money(tot[k])}` : ''});
  $('#p12t').textContent = tp === 'restante' ? `Quanto falta pagar nos próximos ${per} meses` : `Parcelas a pagar nos próximos ${per} meses`;
  $('#plv').textContent = tp === 'restante' ? `Hoje: ${money(sr[0].v[0])}` : `Total nos ${per} meses: ${money(tot.reduce((s, v) => s + v, 0))}`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-gr] button[data-v]'); if (!b) return; grSet(b.closest('[data-gr]').dataset.gr, b.dataset.v); });
document.addEventListener('change', e => { const s = e.target.closest('select[data-grp]'); if (s) grSet(s.dataset.grp, +s.value); });

/* ---------- layout: opções gerais e personalização de cada página ---------- */
const LAYB = {
  inicio: [['hero', 'Frase do mês'], ['kpis', 'Números do mês'], ['meses', 'Receitas e despesas por mês'], ['catven', 'Categorias e vencimentos'], ['avisos', 'Avisos']],
  receitas: [['kpis', 'Números do mês'], ['lista', 'Receitas do mês'], ['grafico', 'Receitas nos últimos 6 meses']],
  despesas: [['kpis', 'Números do mês'], ['lista', 'Despesas do mês'], ['nota', 'Texto de ajuda']],
  cartoes: [['kpis', 'Números do mês'], ['grafico', 'Faturas por mês'], ['faturas', 'Faturas dos cartões'], ['acoes', 'Botões de importar e novo cartão']],
  parcelas: [['filtro', 'Filtro por cartão'], ['kpis', 'Números'], ['grafico', 'Gráfico das parcelas'], ['compras', 'Compras parceladas por cartão']],
  fixos: [['kpis', 'Números'], ['lista', 'Suas assinaturas'], ['nota', 'Texto de ajuda']],
  orcamento: [['kpis', 'Números'], ['limites', 'Limites do mês']],
  metas: [['kpis', 'Números'], ['metas', 'Suas metas']],
  investimentos: [['hero', 'Resumo da carteira'], ['kpis', 'Números'], ['cripto', 'Cripto ao vivo'], ['mercado', 'Mercado hoje'], ['divisao', 'Divisão da carteira'], ['posicoes', 'Posições'], ['planejadas', 'Compras planejadas'], ['historico', 'Histórico de operações']],
  insights: [['intro', 'Texto de abertura'], ['cards', 'Cartões de insights'], ['nota', 'Texto de referência']]
};
function layOf(v) {
  const L = (ui().lay || {})[v] || {}, keys = (LAYB[v] || []).map(b => b[0]);
  const ord = [...(L.ord || []).filter(k => keys.includes(k)), ...keys.filter(k => !(L.ord || []).includes(k))];
  return {ord, hid: (L.hid || []).filter(k => keys.includes(k)), col: L.col === 2 ? 2 : 1};
}
function layApply(v) {
  const pg = $('#' + v); if (!pg || !LAYB[v]) return; const L = layOf(v);
  for (const el of pg.querySelectorAll(':scope > [data-blk]')) { const k = el.dataset.blk; el.style.order = L.ord.indexOf(k) + 1; el.classList.toggle('lyh', L.hid.includes(k)); }
  pg.classList.toggle('c2', L.col === 2);
}
function laySave(v, ch) { const all = {...(ui().lay || {})}, cur = layOf(v); all[v] = {...cur, ...ch}; saveUI({lay: all}); draw(); }
function dLayout(v) {
  if (!LAYB[v]) return;
  const painel = (LAYB[v] || []).filter(([k]) => { const el = $(`#${v} > [data-blk="${k}"]`); return el && el.classList.contains('panel'); }).length;
  const desenha = () => {
    const L = layOf(v), N = Object.fromEntries(LAYB[v]);
    dlg.innerHTML = `<div class="lyd"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(21px*var(--fz))">Personalizar ${esc(VIEWS[v] || v)}</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 14px;font-size:calc(15px*var(--fz))">Escolha o que aparece nesta página e em que ordem. Muda na hora e fica salvo na sua conta.</p>
<h3 class="lyh3">Blocos da página</h3><ol class="ord" id="lyord">${L.ord.map((k, n) => { const off = L.hid.includes(k); return `<li data-v="${k}" class="${off ? 'off' : ''}"><button type="button" class="grip" aria-label="Mover ${esc(N[k])}. Arraste, ou use as setas para cima e para baixo.">${ico('grip-vertical')}</button><span class="n">${n + 1}</span><span class="nm">${esc(N[k])}</span><input type="checkbox" class="tg" role="switch" data-k="${k}" ${off ? '' : 'checked'} aria-label="Mostrar ${esc(N[k])}"></li>`; }).join('')}</ol><p class="sr" id="lylive" aria-live="polite"></p>
${painel >= 2 ? `<h3 class="lyh3">Arrumação</h3><div class="tm" role="group" aria-label="Colunas"><button type="button" data-col="1" aria-pressed="${L.col === 1}"><span>Uma coluna</span></button><button type="button" data-col="2" aria-pressed="${L.col === 2}"><span>Duas colunas</span></button></div><p class="hint" style="margin-top:6px">Em duas colunas, os quadros ficam lado a lado em telas largas. No celular continua uma coluna.</p>` : ''}
<div class="bt" style="justify-content:space-between;margin-top:18px"><button type="button" class="btn" id="lyrst">Voltar ao padrão</button><button type="button" class="btn pri" id="lyok">Pronto</button></div></div>`;
    $('#dx').onclick = $('#lyok').onclick = () => dlg.close();
    $('#lyrst').onclick = () => { const all = {...(ui().lay || {})}; delete all[v]; saveUI({lay: all}); draw(); desenha(); toast('Página de volta ao padrão.'); };
    dlg.querySelector('#lyord').onchange = e => { const c = e.target.closest('input[data-k]'); if (!c) return; const L2 = layOf(v), hid = c.checked ? L2.hid.filter(k => k !== c.dataset.k) : [...L2.hid, c.dataset.k]; if (hid.length >= LAYB[v].length) { c.checked = true; toast('Deixe pelo menos um bloco aparecendo.'); return; } c.closest('li').classList.toggle('off', !c.checked); laySave(v, {hid}); };
    for (const b of dlg.querySelectorAll('[data-col]')) b.onclick = () => { laySave(v, {col: +b.dataset.col}); for (const x of dlg.querySelectorAll('[data-col]')) x.setAttribute('aria-pressed', x === b); };
    dragList(dlg.querySelector('#lyord'), (ord, k, kb) => { laySave(v, {ord}); const n = ord.indexOf(k) + 1; dlg.querySelector('#lylive').textContent = `${N[k]} na posição ${n} de ${ord.length}.`; [...dlg.querySelectorAll('#lyord .n')].forEach((s, m) => { s.textContent = m + 1; }); });
  };
  desenha(); openDlg();
}
const LAYG = {dens: ['n', 'c'], qd: ['b', 's', 'p'], cant: ['r', 'q'], larg: ['l', 't'], tela: ['a', 'n', 'm', 'g']};

/* ---------- tamanho da tela: notebook, monitor ou monitor grande ----------
   Pela largura da janela: abaixo de 600 celular, até 899 tablet, até 1599 notebook, até 2299 monitor, daí para cima monitor grande.
   Em Configurações dá para fixar um tamanho (vale de 900 px para cima). "baixa" = janela com menos de 760 px de altura. */
const TELA_NOME = {cel: 'Celular', tab: 'Tablet', note: 'Notebook', mon: 'Monitor', gde: 'Monitor grande'};
let telaPref = 'a';
function telaDe(w = innerWidth) { return w < 600 ? 'cel' : w < 900 ? 'tab' : w < 1600 ? 'note' : w < 2300 ? 'mon' : 'gde'; }
function telaSync() {
  const h = document.documentElement, det = telaDe(), t = det === 'cel' || det === 'tab' || telaPref === 'a' ? det : {n: 'note', m: 'mon', g: 'gde'}[telaPref];
  const baixa = innerWidth >= 900 && innerHeight < 760, mudou = h.dataset.tela !== t || h.classList.contains('baixa') !== baixa;
  h.dataset.tela = t; h.classList.toggle('baixa', baixa);
  const d = $('#cftelad');
  if (d) d.innerHTML = `<span>Em uso agora:</span> <strong>${TELA_NOME[t]}</strong> <span>· janela de ${innerWidth} × ${innerHeight} px</span>${telaPref !== 'a' && t !== det ? ` <span>(detectado: ${TELA_NOME[det]})</span>` : ''}`;
  return mudou;
}
/* altura dos gráficos acompanha a tela: menor no notebook, maior no monitor grande */
const altG = () => { const h = document.documentElement; return ({note: .9, mon: 1.08, gde: 1.22}[h.dataset.tela] || 1) * (h.classList.contains('baixa') ? .84 : 1); };
let telaT = 0;
addEventListener('resize', () => { clearTimeout(telaT); telaT = setTimeout(() => { if (telaSync() && typeof draw === 'function' && document.querySelector('.page:not([hidden])')) draw(); }, 150); });
function layGlobal(u) {
  const h = document.documentElement;
  telaPref = u.tela; const tAntes = h.dataset.tela; telaSync(); const ts = $('#cftela'); if (ts && document.activeElement !== ts) ts.value = u.tela;
  if (tAntes && tAntes !== h.dataset.tela) requestAnimationFrame(() => typeof draw === 'function' && draw());
  h.classList.toggle('cmp', u.dens === 'c'); h.classList.toggle('qds', u.qd === 's'); h.classList.toggle('qdp', u.qd === 'p'); h.classList.toggle('rq', u.cant === 'q'); h.classList.toggle('lwt', u.larg === 't');
  try { localStorage.setItem('cf.lay', JSON.stringify({dens: u.dens, qd: u.qd, cant: u.cant, larg: u.larg, tela: u.tela})); } catch {}
  for (const b of $$('[data-lg]')) { const [k, v] = b.dataset.lg.split(':'); b.setAttribute('aria-pressed', u[k] === v); }
}

/* ---------- desfazer: botão no topo de todas as páginas ---------- */
const HLBL = g => {
  if (g.lbl) return g.lbl;
  const p = (g.w[0] || {}).p || '', m = p.match(/lanc\/(\d{4}-\d{2})$/);
  return m ? `Lançamentos de ${ml(mi(m[1]))}` : /\/rec\//.test(p) ? 'Receita ou despesa fixa' : /\/metas\//.test(p) ? 'Metas' : /\/ops\//.test(p) ? 'Investimentos' : /pagas$/.test(p) ? 'Fatura paga ou não paga' : /cfg$/.test(p) ? 'Cartões, categorias e limites' : 'Alteração';
};
function histUI() {
  const b = $('#desf'); if (!b) return; const n = HIST.length, g = HIST[n - 1];
  b.disabled = !n || S.ro; b.title = g ? `Desfazer: ${HLBL(g)}` : 'Nada para desfazer'; b.setAttribute('aria-label', g ? `Desfazer: ${HLBL(g)}` : 'Desfazer');
  const c = $('#desfn'); c.textContent = n > 9 ? '9+' : n; c.hidden = !n;
}
function histMenu() {
  const L = HIST.slice(-8).reverse();
  $('#desfm').innerHTML = `<p class="kbh">Últimas mudanças nesta sessão</p>${L.map((g, k) => `<button type="button" role="menuitem" tabindex="-1" class="kbi" data-hu="${k + 1}">${ico(k ? 'history' : 'undo-2')}<span>${k ? `Voltar até antes de: ${esc(HLBL(g))}` : `Desfazer: ${esc(HLBL(g))}`}<small>${hhmm(g.at)}</small></span></button>`).join('')}`;
}
async function histUndo(n = 1, quieto) {
  if (!HIST.length || histMute) return;
  const gs = HIST.splice(Math.max(0, HIST.length - n)), lbl = HLBL(gs[0]), um = gs.length === 1 ? HLBL(gs[gs.length - 1]) : null;
  histCur = null; histMute++;
  try {
    for (const g of gs.slice().reverse()) for (const w of g.w) { if (w.b === null) await del(w.r); else await put(w.r, w.b); }
    if (!quieto) toast(gs.length === 1 ? `Desfeito: ${um}` : `Voltou para antes de: ${lbl}`); else $('#toast').hidden = true;
  } catch (e) { toast(failMsg(e)); }
  finally { histMute--; histUI(); }
}
const histLimpa = () => { HIST.length = 0; histCur = null; histUI(); };

/* ---------- idioma: português (principal), inglês e espanhol ---------- */
const I18N = new Map();
for (const l of "+ Nova categoria…\t+ New category…\t+ Nueva categoría…\n+ Novo lançamento\t+ New entry\t+ Nuevo registro\nA barra mostra quanto do limite já foi usado. Ela fica laranja perto do limite e vermelha quando passa.\tThe bar shows how much of the limit is used. It turns orange near the limit and red when it goes over.\tLa barra muestra cuánto del límite ya se usó. Se pone naranja cerca del límite y roja cuando lo supera.\nA busca de cotações não está disponível. Informe os preços à mão.\tQuote search isn't available. Enter the prices by hand.\tLa búsqueda de cotizaciones no está disponible. Ingresa los precios a mano.\nA busca na web não está disponível aqui. Nas posições, use “informar preço” para digitar a cotação.\tWeb search isn't available here. In your positions, use “enter price” to type the quote.\tLa búsqueda web no está disponible aquí. En las posiciones, usa “ingresar precio” para escribir la cotización.\nA conexão com seus dados caiu. Recarregue a página.\tThe connection to your data dropped. Reload the page.\tSe perdió la conexión con tus datos. Recarga la página.\nA data que está aqui foi estimada pela parcela da fatura. Informe a data real para as parcelas ficarem certas.\tThis date was estimated from the installment on the bill. Enter the real date so the installments are right.\tEsta fecha se estimó a partir de la cuota de la factura. Ingresa la fecha real para que las cuotas queden bien.\nA fatura\tThe bill\tLa factura\nA fatura {C} de {V} vence em {N} dias ({D}).\tThe {C} bill of {V} is due in {N} days ({D}).\tLa factura {C} de {V} vence en {N} días ({D}).\nA nova senha precisa ter pelo menos {N} caracteres.\tThe new password needs at least {N} characters.\tLa nueva contraseña necesita al menos {N} caracteres.\nA partir de\tStarting\tA partir de\nA previsão usa o que já está lançado: receitas e despesas fixas e parcelas. Gastos novos ainda não entram.\tThe forecast uses what's already entered: recurring income and expenses, and installments. New spending isn't counted yet.\tLa previsión usa lo que ya está registrado: ingresos y gastos fijos y cuotas. Los gastos nuevos aún no entran.\nA página que abre logo depois da senha.\tThe page that opens right after the password.\tLa página que se abre justo después de la contraseña.\nA senha atual está incorreta.\tThe current password is wrong.\tLa contraseña actual es incorrecta.\nA senha precisa ter pelo menos {N} caracteres.\tThe password needs at least {N} characters.\tLa contraseña necesita al menos {N} caracteres.\nAberta\tOpen\tAbierta\nAbra esta página no Claude, com sua conta, para salvar.\tOpen this page in Claude, signed in, to save.\tAbre esta página en Claude, con tu cuenta, para guardar.\nAbra esta página no Claude, com sua conta, para usar o controle financeiro.\tOpen this page in Claude, signed in, to use the finance tracker.\tAbre esta página en Claude, con tu cuenta, para usar el control financiero.\nAbre o assistente do primeiro acesso para escolher seus bancos.\tOpens the first-access assistant to choose your banks.\tAbre el asistente del primer acceso para elegir tus bancos.\nAbrir assistente\tOpen assistant\tAbrir asistente\nAbrir menu\tOpen menu\tAbrir menú\nAcademia\tGym\tGimnasio\nAcademia e esporte\tGym and sports\tGimnasio y deporte\nAcompanhar\tWatch\tSeguir\nAdicionar\tAdd\tAgregar\nAdicionar cartão\tAdd card\tAgregar tarjeta\nAguarde…\tPlease wait…\tEspera…\nAjuda\tHelp\tAyuda\nAjustar {C}\tAdjust {C}\tAjustar {C}\nAjustes\tAdjustments\tAjustes\nAlerta\tAlert\tAlerta\nAlgo deu errado ao montar esta tela. Recarregue a página.\tSomething went wrong building this screen. Reload the page.\tAlgo salió mal al armar esta pantalla. Recarga la página.\nAlterar a data da compra\tChange the purchase date\tCambiar la fecha de compra\nAlternar entre claro e escuro\tSwitch between light and dark\tAlternar entre claro y oscuro\nAluguel recebido\tRent received\tAlquiler recibido\nAluguel, condomínio, escola, na conta ou no cartão.\tRent, building fees, school, from the account or on the card.\tAlquiler, expensas, escuela, en la cuenta o con tarjeta.\nAnote o que pretende comprar e o preço-alvo. Quando comprar, toque em “Comprei” e a compra entra na posição.\tNote what you plan to buy and the target price. When you buy, tap “Bought” and it goes into the position.\tAnota lo que piensas comprar y el precio objetivo. Cuando compres, toca “Compré” y la compra entra en la posición.\nAnotei o código num lugar seguro\tI saved the code somewhere safe\tGuardé el código en un lugar seguro\nAo recolher o menu\tWhen collapsing the menu\tAl contraer el menú\nAparência\tAppearance\tApariencia\nAplicando…\tApplying…\tAplicando…\nAplicar esta cor\tUse this color\tUsar este color\nArquivo CSV\tCSV file\tArchivo CSV\nArraste para mudar a largura do menu\tDrag to change the menu width\tArrastra para cambiar el ancho del menú\nAs compras dele passam a contar como conta.\tIts purchases will count as account payments.\tSus compras pasan a contar como cuenta.\nAs compras no cartão aparecem somadas na fatura de cada cartão, no mês em que ela vence. Clique numa fatura para ver as compras dela na página Cartões.\tCard purchases are added up in each card's bill, in the month it's due. Click a bill to see its purchases on the Cards page.\tLas compras con tarjeta aparecen sumadas en la factura de cada tarjeta, en el mes en que vence. Haz clic en una factura para ver sus compras en la página Tarjetas.\nAs compras parceladas de cada cartão. Clique na data para corrigir a data da compra.\tEach card's installment purchases. Click the date to fix the purchase date.\tLas compras en cuotas de cada tarjeta. Haz clic en la fecha para corregir la fecha de compra.\nAs contas não carregaram agora. Verifique a conexão.\tThe accounts didn't load. Check your connection.\tLas cuentas no cargaron. Revisa la conexión.\nAs despesas de {M} passam as receitas em {V}.\t{M} expenses exceed income by {V}.\tLos gastos de {M} superan los ingresos en {V}.\nAs duas senhas novas não são iguais.\tThe two new passwords don't match.\tLas dos contraseñas nuevas no coinciden.\nAs duas senhas não são iguais.\tThe two passwords don't match.\tLas dos contraseñas no coinciden.\nAs faturas que vencem em {M} somam {V}, ou {N}% do que entra no mês.\tBills due in {M} add up to {V}, or {N}% of the month's income.\tLas facturas que vencen en {M} suman {V}, o el {N}% de lo que entra en el mes.\nAs faturas que vencem em {M} somam {V}.\tBills due in {M} add up to {V}.\tLas facturas que vencen en {M} suman {V}.\nAs opções que aparecem ao lançar uma receita ou despesa. Toque no × para tirar uma que você não usa.\tThe options shown when you enter income or an expense. Tap × to remove one you don't use.\tLas opciones que aparecen al registrar un ingreso o gasto. Toca × para quitar una que no usas.\nAs próximas contas e faturas, em ordem de data.\tUpcoming bills and payments, by date.\tLas próximas cuentas y facturas, por fecha.\nAs referências são regras gerais de organização financeira, usadas para comparar. Não são recomendações de investimento.\tThe benchmarks are general personal-finance rules, used for comparison. They aren't investment advice.\tLas referencias son reglas generales de organización financiera, usadas para comparar. No son recomendaciones de inversión.\nAs {N} maiores\tTop {N}\tLas {N} mayores\nAssinatura\tSubscription\tSuscripción\nAssinaturas\tSubscriptions\tSuscripciones\nAssuntos\tTopics\tTemas\nAssuntos das configurações\tSettings topics\tTemas de la configuración\nAtenção\tAttention\tAtención\nAtivo\tAsset\tActivo\nAtualizar\tRefresh\tActualizar\nAvisos\tNotices\tAvisos\nAzul\tBlue\tAzul\nAções que você acompanha\tStocks you watch\tAcciones que sigues\nBaixar cópia de segurança\tDownload backup\tDescargar copia de seguridad\nBanco\tBank\tBanco\nBancos\tBanks\tBancos\nBem-vindo ao seu controle financeiro\tWelcome to your finance tracker\tBienvenido a tu control financiero\nBem-vindo! Quais cartões você usa?\tWelcome! Which cards do you use?\t¡Bienvenido! ¿Qué tarjetas usas?\nBitcoin, Ethereum e Solana em reais, atualizados a cada minuto.\tBitcoin, Ethereum and Solana in reais, updated every minute.\tBitcoin, Ethereum y Solana en reales, actualizados cada minuto.\nBloquear\tLock\tBloquear\nBloquear agora\tLock now\tBloquear ahora\nBloqueio automático\tAuto-lock\tBloqueo automático\nBolsa B3\tB3 exchange\tBolsa B3\nBolsa de tecnologia dos EUA\tUS tech exchange\tBolsa tecnológica de EE. UU.\nBuscando índices e cotações na web. Pode levar até um minuto…\tFetching indices and quotes from the web. This can take up to a minute…\tBuscando índices y cotizaciones en la web. Puede tardar hasta un minuto…\nBuscar descrição ou categoria\tSearch description or category\tBuscar descripción o categoría\nBuscar despesa\tSearch expenses\tBuscar gasto\nBuscar receita\tSearch income\tBuscar ingreso\nBônus\tBonus\tBono\nCada ajuste tem uma explicação curta e é salvo na hora.\tEach setting has a short explanation and is saved right away.\tCada ajuste tiene una explicación corta y se guarda al instante.\nCada ativo com preço médio, cotação e resultado. Use Compra e Venda para registrar.\tEach asset with average price, quote and result. Use Purchase and Sale to record.\tCada activo con precio medio, cotización y resultado. Usa Compra y Venta para registrar.\nCada cartão aparece numa linha só, com o total da fatura. Clique nela para ver as compras.\tEach card shows on one line with the bill total. Click it to see the purchases.\tCada tarjeta aparece en una sola línea, con el total de la factura. Haz clic para ver las compras.\nCada cartão responde a uma pergunta sobre o seu dinheiro, em linguagem simples. Os números são do mês escolhido no topo.\tEach card answers a question about your money in plain language. The numbers are for the month chosen at the top.\tCada tarjeta responde una pregunta sobre tu dinero, en lenguaje simple. Los números son del mes elegido arriba.\nCada entrada do mês. Use Editar para corrigir ou Excluir para apagar.\tEvery income entry this month. Use Edit to fix or Delete to remove.\tCada ingreso del mes. Usa Editar para corregir o Eliminar para borrar.\nCada meta mostra quanto falta e quanto guardar por mês para chegar na data.\tEach goal shows what's left and how much to save per month to reach the date.\tCada meta muestra cuánto falta y cuánto ahorrar por mes para llegar a la fecha.\nCada página tem um tutorial curto. O botão ? no topo mostra o da página aberta.\tEach page has a short tutorial. The ? button at the top shows the one for the open page.\tCada página tiene un tutorial corto. El botón ? de arriba muestra el de la página abierta.\nCadastre os fixos\tAdd recurring items\tRegistra los fijos\nCadastre outro cartão escolhendo o banco, o dia de fechamento e o de vencimento.\tAdd another card by choosing the bank, the closing day and the due day.\tRegistra otra tarjeta eligiendo el banco, el día de cierre y el de vencimiento.\nCadastre seus cartões\tAdd your cards\tRegistra tus tarjetas\nCancelar\tCancel\tCancelar\nCarregando seus dados…\tLoading your data…\tCargando tus datos…\nCarregando…\tLoading…\tCargando…\nCarro\tCar\tAuto\nCartão\tCard\tTarjeta\nCartão de crédito\tCredit card\tTarjeta de crédito\nCartão {C}\t{C} card\tTarjeta {C}\nCartões\tCards\tTarjetas\nCategoria\tCategory\tCategoría\nCategorias\tCategories\tCategorías\nCelular e internet\tPhone and internet\tCelular e internet\nClaro\tLight\tClaro\nClique num mês para ver a fatura dele sem sair do mês principal.\tClick a month to see its bill without leaving the main month.\tHaz clic en un mes para ver su factura sin salir del mes principal.\nColoque as ações, fundos imobiliários ou ETFs da B3 que quer seguir, mesmo sem ter na carteira.\tAdd the B3 stocks, real estate funds or ETFs you want to follow, even if you don't own them.\tAgrega las acciones, fondos inmobiliarios o ETF de la B3 que quieres seguir, aunque no los tengas en cartera.\nComo estão seus investimentos?\tHow are your investments doing?\t¿Cómo van tus inversiones?\nComo ficam os próximos {N} meses?\tWhat do the next {N} months look like?\t¿Cómo quedan los próximos {N} meses?\nComo mostrar as compras\tHow to show purchases\tCómo mostrar las compras\nComo você quer informar\tHow you want to enter it\tCómo quieres informarlo\nCompare receitas e despesas dos últimos meses e veja se está sobrando ou faltando.\tCompare income and expenses over recent months and see whether you have money left or are short.\tCompara ingresos y gastos de los últimos meses y mira si te sobra o te falta.\nCompra\tPurchase\tCompra\nCompra mais antiga\tOldest purchase\tCompra más antigua\nCompra mais recente\tNewest purchase\tCompra más reciente\nCompra nova\tNew purchase\tCompra nueva\nCompra parcelada\tInstallment purchase\tCompra en cuotas\nCompra planejada\tPlanned purchase\tCompra planificada\nCompra à vista: deixe {N}.\tSingle payment: leave {N}.\tCompra al contado: deja {N}.\nCompras\tShopping\tCompras\nCompras no cartão entram no mês em que a fatura vence. O traço marca o limite do orçamento.\tCard purchases count in the month the bill is due. The line marks the budget limit.\tLas compras con tarjeta entran en el mes en que vence la factura. La línea marca el límite del presupuesto.\nCompras parceladas por cartão\tInstallment purchases by card\tCompras en cuotas por tarjeta\nCompras planejadas\tPlanned purchases\tCompras planificadas\nCompras à vista\tSingle payments\tCompras al contado\nConcluir\tFinish\tTerminar\nConectando ao CoinGecko…\tConnecting to CoinGecko…\tConectando con CoinGecko…\nConectando…\tConnecting…\tConectando…\nConecte o CoinGecko nas configurações de conectores do Claude e toque em tentar de novo.\tConnect CoinGecko in Claude's connector settings and tap try again.\tConecta CoinGecko en la configuración de conectores de Claude y toca intentar de nuevo.\nConectores não funcionam nesta visualização da página.\tConnectors don't work in this page preview.\tLos conectores no funcionan en esta vista de la página.\nConferir e aplicar\tReview and apply\tRevisar y aplicar\nConfigurar de novo os cartões\tSet up the cards again\tConfigurar de nuevo las tarjetas\nConfigurações\tSettings\tConfiguración\nConfira o e-mail.\tCheck the email.\tRevisa el correo.\nConfira o que muda antes de aplicar.\tReview what changes before applying.\tRevisa lo que cambia antes de aplicar.\nConfira o telefone.\tCheck the phone number.\tRevisa el teléfono.\nConta\tAccount\tCuenta\nConta ou Pix\tAccount or Pix\tCuenta o Pix\nConta ou Pix (extrato do banco)\tAccount or Pix (bank statement)\tCuenta o Pix (extracto del banco)\nConta, Pix ou dinheiro\tAccount, Pix or cash\tCuenta, Pix o efectivo\nContas da casa\tHousehold bills\tCuentas de la casa\nContas do mês\tThis month's bills\tCuentas del mes\nContinuar\tContinue\tContinuar\nControle\tFinance\tControl\nControle financeiro\tFinance tracker\tControl financiero\nCopiar código\tCopy code\tCopiar código\nCopiar lançamentos do mês (planilha)\tCopy the month's entries (spreadsheet)\tCopiar los registros del mes (planilla)\nCor de destaque\tAccent color\tColor de acento\nCorrida\tRunning\tRunning\nCotação\tQuote\tCotización\nCotação ao vivo de cripto indisponível nesta visualização.\tLive crypto quotes aren't available in this preview.\tLa cotización en vivo de cripto no está disponible en esta vista.\nCriar conta\tCreate account\tCrear cuenta\nCriar meta de reserva\tCreate a savings goal\tCrear meta de reserva\nCriar outra conta\tCreate another account\tCrear otra cuenta\nCriar sua conta\tCreate your account\tCrea tu cuenta\nCrie uma meta com “reserva” no nome para acompanhar aqui quantos meses ela já cobre.\tCreate a goal with “reserva” in the name to track here how many months it already covers.\tCrea una meta con “reserva” en el nombre para ver aquí cuántos meses ya cubre.\nCrie uma meta, como reserva de emergência ou uma viagem, e registre quanto já guardou. O sistema mostra quanto guardar por mês para chegar no prazo.\tCreate a goal, like an emergency fund or a trip, and record how much you've saved. It shows how much to save per month to hit the deadline.\tCrea una meta, como un fondo de emergencia o un viaje, y registra cuánto ya ahorraste. El sistema muestra cuánto ahorrar por mes para llegar al plazo.\nCrie uma meta, como reserva de emergência ou viagem.\tCreate a goal, like an emergency fund or a trip.\tCrea una meta, como fondo de emergencia o viaje.\nCripto\tCrypto\tCripto\nCripto ao vivo\tLive crypto\tCripto en vivo\nCripto ao vivo pelo CoinGecko, atualizada a cada minuto.\tLive crypto from CoinGecko, updated every minute.\tCripto en vivo de CoinGecko, actualizada cada minuto.\nCuidados pessoais\tPersonal care\tCuidado personal\nCusto estimado\tEstimated cost\tCosto estimado\nCódigo (ex.: PETR4, BOVA11, HGLG11)\tTicker (e.g. PETR4, BOVA11, HGLG11)\tCódigo (ej.: PETR4, BOVA11, HGLG11)\nCódigo da ação\tStock ticker\tCódigo de la acción\nCódigo de recuperação\tRecovery code\tCódigo de recuperación\nCódigo, ex.: PETR4\tTicker, e.g. PETR4\tCódigo, ej.: PETR4\nCópia de segurança baixada. Guarde o arquivo num lugar seguro.\tBackup downloaded. Keep the file somewhere safe.\tCopia de seguridad descargada. Guarda el archivo en un lugar seguro.\nCópia restaurada.\tBackup restored.\tCopia restaurada.\nCópia restaurada. Ela estava vazia.\tBackup restored. It was empty.\tCopia restaurada. Estaba vacía.\nDados da conta salvos.\tAccount details saved.\tDatos de la cuenta guardados.\nDados da planilha importados.\tSpreadsheet data imported.\tDatos de la planilla importados.\nData\tDate\tFecha\nData da compra\tPurchase date\tFecha de compra\nData estimada. Clique para informar a data certa.\tEstimated date. Click to enter the right date.\tFecha estimada. Haz clic para ingresar la fecha correcta.\nDefina limites\tSet limits\tDefine límites\nDefina quanto quer gastar por mês numa categoria.\tSet how much you want to spend per month in a category.\tDefine cuánto quieres gastar por mes en una categoría.\nDefinir limite\tSet limit\tDefinir límite\nDefinir limites\tSet limits\tDefinir límites\nDepois de {N} hora\tAfter {N} hour\tDespués de {N} hora\nDepois de {N} minutos\tAfter {N} minutes\tDespués de {N} minutos\nDesbloquear\tUnlock\tDesbloquear\nDescartar\tDiscard\tDescartar\nDescrição\tDescription\tDescripción\nDesmarcar como paga\tMark as unpaid\tDesmarcar como pagada\nDespesa\tExpense\tGasto\nDespesa fixa\tRecurring expense\tGasto fijo\nDespesas\tExpenses\tGastos\nDespesas de {MY}: {V}\tExpenses for {MY}: {V}\tGastos de {MY}: {V}\nDespesas de {M}\t{M} expenses\tGastos de {M}\nDespesas do mês\tThis month's expenses\tGastos del mes\nDespesas fixas\tRecurring expenses\tGastos fijos\nDespesas por categoria\tExpenses by category\tGastos por categoría\nDia\tDay\tDía\nDia a dia\tEveryday\tDía a día\nDia do mês\tDay of the month\tDía del mes\nDividendos e juros\tDividends and interest\tDividendos e intereses\nDivisão da carteira\tPortfolio split\tDivisión de la cartera\nDoações\tDonations\tDonaciones\nDê um nome a cada cartão.\tGive each card a name.\tPonle un nombre a cada tarjeta.\nE-mail\tEmail\tCorreo\nEditar\tEdit\tEditar\nEditar dados\tEdit details\tEditar datos\nEditar dados da conta\tEdit account details\tEditar datos de la cuenta\nEditar meta\tEdit goal\tEditar meta\nEditar operação\tEdit trade\tEditar operación\nEditar {C}\tEdit {C}\tEditar {C}\nEducação\tEducation\tEducación\nEle é a forma de recuperar a conta se você esquecer a senha. Ele não aparece de novo.\tIt's how you recover the account if you forget the password. It won't be shown again.\tEs la forma de recuperar la cuenta si olvidas la contraseña. No vuelve a aparecer.\nEletrônicos\tElectronics\tElectrónica\nEm andamento\tIn progress\tEn curso\nEm quatro passos o sistema fica pronto. Tudo o que você lançar fica salvo só na sua conta.\tFour steps and you're set. Everything you enter is saved only in your account.\tEn cuatro pasos el sistema queda listo. Todo lo que registres se guarda solo en tu cuenta.\nEm que parcela ela está na fatura de {M}\tWhich installment it is on the {M} bill\tEn qué cuota está en la factura de {M}\nEm {M}, as despesas passam as receitas: para cada {V} que entram, saem {V}.\tIn {M}, expenses exceed income: for every {V} coming in, {V} goes out.\tEn {M}, los gastos superan los ingresos: por cada {V} que entran, salen {V}.\nEmbaça os números. O olho no topo liga e desliga na hora.\tBlurs the numbers. The eye at the top turns it on and off instantly.\tDifumina los números. El ojo de arriba lo activa y desactiva al instante.\nEncerrar\tEnd\tTerminar\nEntrar\tSign in\tEntrar\nEntrar com outra conta\tSign in with another account\tEntrar con otra cuenta\nEntre na sua conta do Claude para usar o controle financeiro.\tSign in to your Claude account to use the finance tracker.\tInicia sesión en tu cuenta de Claude para usar el control financiero.\nEscolha a ordem das páginas, o tamanho do menu e por onde começar.\tChoose the page order, the menu size and where to start.\tElige el orden de las páginas, el tamaño del menú y por dónde empezar.\nEscolha as categorias que quer controlar e quanto pode gastar em cada uma.\tChoose the categories you want to control and how much you can spend on each.\tElige las categorías que quieres controlar y cuánto puedes gastar en cada una.\nEscolha o arquivo CSV.\tChoose the CSV file.\tElige el archivo CSV.\nEscolha o mês\tChoose the month\tElige el mes\nEscolha o que quer ajustar: conta, segurança, aparência, menu, cartões e categorias.\tChoose what to adjust: account, security, appearance, menu, cards and categories.\tElige qué ajustar: cuenta, seguridad, apariencia, menú, tarjetas y categorías.\nEscolha qual conector CoinGecko usar quando o Claude perguntar.\tChoose which CoinGecko connector to use when Claude asks.\tElige qué conector de CoinGecko usar cuando Claude pregunte.\nEscolha uma cor e veja a prévia nos dois modos antes de aplicar.\tPick a color and preview it in both modes before applying.\tElige un color y mira la vista previa en los dos modos antes de aplicar.\nEscolher cartão\tChoose card\tElegir tarjeta\nEscolher meus cartões\tChoose my cards\tElegir mis tarjetas\nEsconder tudo\tHide everything\tOcultar todo\nEscreva o nome do outro banco.\tType the other bank's name.\tEscribe el nombre del otro banco.\nEscuro\tDark\tOscuro\nEsqueci a senha\tForgot password\tOlvidé la contraseña\nEsse usuário já existe. Escolha outro.\tThat username is taken. Choose another.\tEse usuario ya existe. Elige otro.\nEsta conta vai ficar com os dados que já estão no controle.\tThis account keeps the data already in the tracker.\tEsta cuenta se queda con los datos que ya están en el control.\nEsta página ainda não tem tutorial.\tThis page doesn't have a tutorial yet.\tEsta página aún no tiene tutorial.\nEste botão mostra o tutorial da página aberta sempre que precisar.\tThis button shows the open page's tutorial whenever you need it.\tEste botón muestra el tutorial de la página abierta cuando lo necesites.\nEste botão registra uma despesa ou receita. Em cada página ele lança o que faz sentido ali.\tThis button records an expense or income. On each page it adds what makes sense there.\tEste botón registra un gasto o ingreso. En cada página registra lo que tiene sentido ahí.\nEx.: Credicard\tE.g. Credicard\tEj.: Credicard\nEx.: Restituição do IR, Pets\tE.g. Tax refund, Pets\tEj.: Devolución de impuestos, Mascotas\nEx.: aluguel, Spotify, salário\tE.g. rent, Spotify, salary\tEj.: alquiler, Spotify, sueldo\nEx.: mercado, farmácia, tênis\tE.g. groceries, pharmacy, sneakers\tEj.: supermercado, farmacia, zapatillas\nEx.: reserva de emergência, viagem\tE.g. emergency fund, trip\tEj.: fondo de emergencia, viaje\nEx.: salário, PLR, restituição\tE.g. salary, profit sharing, refund\tEj.: sueldo, participación en utilidades, devolución\nEx.: se a fatura mostra “{D}”, informe {N}. A data da compra fica estimada e você pode corrigir depois.\tE.g. if the bill shows “{D}”, enter {N}. The purchase date is estimated and you can fix it later.\tEj.: si la factura muestra “{D}”, ingresa {N}. La fecha de compra queda estimada y puedes corregirla después.\nExcluir\tDelete\tEliminar\nExpandir menu\tExpand menu\tExpandir menú\nExtras\tExtras\tExtras\nFalta pagar\tLeft to pay\tFalta pagar\nFalta permitir o CoinGecko nesta página.\tCoinGecko still needs to be allowed on this page.\tFalta permitir CoinGecko en esta página.\nFarmácia\tPharmacy\tFarmacia\nFatura\tBill\tFactura\nFatura anterior\tPrevious bill\tFactura anterior\nFatura de\tBill for\tFactura de\nFatura de {MY}: {V}\t{MY} bill: {V}\tFactura de {MY}: {V}\nFatura de {M}: fecha em {D} e vence em {D}\t{M} bill: closes {D}, due {D}\tFactura de {M}: cierra el {D} y vence el {D}\nFatura de {M}: {V}\t{M} bill: {V}\tFactura de {M}: {V}\nFatura do {C}\t{C} bill\tFactura de {C}\nFatura {C}\t{C} bill\tFactura {C}\nFaturas de\tBills for\tFacturas de\nFaturas de cartão\tCard bills\tFacturas de tarjeta\nFaturas de {M}\t{M} bills\tFacturas de {M}\nFaturas do {C}\t{C} bills\tFacturas de {C}\nFecha a tela na hora. Para voltar, só com a senha.\tLocks the screen right away. Only the password gets you back in.\tBloquea la pantalla al instante. Para volver, solo con la contraseña.\nFecha no dia\tCloses on day\tCierra el día\nFechada\tClosed\tCerrada\nFechar\tClose\tCerrar\nFechar menu\tClose menu\tCerrar menú\nFicam de fora, como você pediu\tLeft out, as you asked\tQuedan fuera, como pediste\nFixa\tRecurring\tFija\nFixas\tRecurring\tFijas\nFixo\tRecurring\tFijo\nFixos\tRecurring\tFijos\nFixos e assinaturas\tRecurring and subscriptions\tFijos y suscripciones\nFixos e parcelas\tRecurring and installments\tFijos y cuotas\nFixos entram sozinhos todo mês. Os da categoria Assinaturas aparecem no quadro de assinaturas. Ao editar, a mudança vale do mês escolhido em diante, e os meses anteriores ficam como estavam.\tRecurring items are added every month on their own. Those in the Subscriptions category show in the subscriptions panel. When you edit, the change applies from the chosen month on, and earlier months stay as they were.\tLos fijos entran solos cada mes. Los de la categoría Suscripciones aparecen en el cuadro de suscripciones. Al editar, el cambio vale desde el mes elegido en adelante, y los meses anteriores quedan como estaban.\nFixos no cartão\tRecurring on the card\tFijos en la tarjeta\nFixos que não apareceram nesta fatura\tRecurring items missing from this bill\tFijos que no aparecieron en esta factura\nFontes:\tSources:\tFuentes:\nFundos imobiliários da B3\tB3 real estate funds\tFondos inmobiliarios de la B3\nFérias\tVacation pay\tVacaciones\nGanho\tGain\tGanancia\nGasto nessas categorias\tSpent in these categories\tGastado en estas categorías\nGerar código\tGenerate code\tGenerar código\nGrafite\tGraphite\tGrafito\nGráfico de receitas e despesas por mês\tChart of income and expenses by month\tGráfico de ingresos y gastos por mes\nGuardado nas metas\tSaved in goals\tAhorrado en metas\nGuardar\tSave\tGuardar\nGuarde seu código\tSave your code\tGuarda tu código\nHistórico de operações\tTrade history\tHistorial de operaciones\nHoje\tToday\tHoy\nImportando…\tImporting…\tImportando…\nImportar\tImport\tImportar\nImportar fatura\tImport bill\tImportar factura\nImportar ou lançar à mão\tImport or enter by hand\tImportar o registrar a mano\nImpostos e taxas\tTaxes and fees\tImpuestos y tasas\nInforme o preço atual. Ele fica salvo até a próxima atualização.\tEnter the current price. It stays saved until the next update.\tIngresa el precio actual. Queda guardado hasta la próxima actualización.\nInsights\tInsights\tInsights\nInvestido\tInvested\tInvertido\nInvestimentos\tInvestments\tInversiones\nIr para Investimentos\tGo to Investments\tIr a Inversiones\nJá cadastrado\tAlready added\tYa registrado\nJá estou pagando\tAlready paying\tYa estoy pagando\nJá fiz\tDone already\tYa lo hice\nJá guardado (R$)\tAlready saved (R$)\tYa ahorrado (R$)\nLance as compras de ações, FIIs e ETFs da B3 e de criptomoedas. Preço médio, resultado e peso de cada ativo são calculados sozinhos.\tRecord purchases of B3 stocks, real estate funds, ETFs and crypto. Average price, result and weight of each asset are calculated for you.\tRegistra las compras de acciones, FII y ETF de la B3 y de criptomonedas. El precio medio, el resultado y el peso de cada activo se calculan solos.\nLance as compras parceladas\tAdd installment purchases\tRegistra las compras en cuotas\nLance as receitas de {M} para ver quanto sobra.\tEnter {M} income to see what's left.\tRegistra los ingresos de {M} para ver cuánto sobra.\nLance suas despesas para calcular quanto seria uma boa reserva.\tEnter your expenses to work out a good emergency fund size.\tRegistra tus gastos para calcular cuánto sería un buen fondo de reserva.\nLançar\tAdd\tRegistrar\nLançar à mão\tEnter by hand\tRegistrar a mano\nLargura do menu\tMenu width\tAncho del menú\nLargura do menu aberto\tOpen menu width\tAncho del menú abierto\nLazer\tLeisure\tOcio\nLeituras simples do seu mês: o que está bom e o que pede atenção.\tSimple readings of your month: what's fine and what needs attention.\tLecturas simples de tu mes: qué está bien y qué pide atención.\nLer arquivo\tRead file\tLeer archivo\nLetras, números, ponto, hífen ou sublinhado.\tLetters, numbers, dot, hyphen or underscore.\tLetras, números, punto, guion o guion bajo.\nLigar cotações ao vivo\tTurn on live quotes\tActivar cotizaciones en vivo\nLimite\tLimit\tLímite\nLimite (R$)\tLimit (R$)\tLímite (R$)\nLimite de uso do Claude atingido. Tente mais tarde ou informe o preço à mão.\tClaude usage limit reached. Try later or enter the price by hand.\tSe alcanzó el límite de uso de Claude. Intenta más tarde o ingresa el precio a mano.\nLimite por mês (R$)\tMonthly limit (R$)\tLímite por mes (R$)\nLimites de\tLimits for\tLímites de\nLimites de {M}\t{M} limits\tLímites de {M}\nLimites do mês\tThis month's limits\tLímites del mes\nLimites por categoria\tLimits by category\tLímites por categoría\nLimites somados\tTotal limits\tLímites sumados\nLivre das parcelas em\tFree of installments in\tLibre de cuotas en\nMaior parcela\tLargest installment\tCuota mayor\nMaior valor\tHighest amount\tMayor valor\nMaior valor a pagar\tMost left to pay\tMayor valor por pagar\nMaior valor total\tHighest total\tMayor valor total\nMarcar como paga\tMark as paid\tMarcar como pagada\nMenor parcela\tSmallest installment\tCuota menor\nMenor valor\tLowest amount\tMenor valor\nMenor valor a pagar\tLeast left to pay\tMenor valor por pagar\nMenor valor total\tLowest total\tMenor valor total\nMenu\tMenu\tMenú\nMenu de volta ao padrão.\tMenu reset to default.\tMenú restablecido.\nMercado\tGroceries\tSupermercado\nMeses futuros aparecem claros: são a previsão com fixos e parcelas já lançados\tFuture months appear lighter: they're the forecast from recurring items and installments already entered\tLos meses futuros aparecen más claros: son la previsión con fijos y cuotas ya registrados\nMetas\tGoals\tMetas\nModo\tMode\tModo\nModo claro\tLight mode\tModo claro\nModo escuro\tDark mode\tModo oscuro\nMoradia\tHousing\tVivienda\nMostra o tutorial na primeira vez que você abre cada página.\tShows the tutorial the first time you open each page.\tMuestra el tutorial la primera vez que abres cada página.\nMostrar senha\tShow password\tMostrar contraseña\nMostrar valores\tShow amounts\tMostrar valores\nMovimento\tMovement\tMovimiento\nMovimento removido.\tMovement removed.\tMovimiento eliminado.\nMudam de fatura com o novo fechamento\tMove to another bill with the new closing day\tCambian de factura con el nuevo cierre\nMês a mês\tMonth by month\tMes a mes\nMês anterior\tPrevious month\tMes anterior\nNa fatura de\tOn the bill for\tEn la factura de\nNa fatura de {M}: parcela {N} de {N}. Última parcela em {MA}.\tOn the {M} bill: installment {N} of {N}. Last installment in {MA}.\tEn la factura de {M}: cuota {N} de {N}. Última cuota en {MA}.\nNada lançado em {M}\tNothing entered in {M}\tNada registrado en {M}\nNenhum cartão cadastrado.\tNo cards added.\tNinguna tarjeta registrada.\nNenhum limite definido. Escolha abaixo uma categoria com gastos ou use o botão “Novo limite”.\tNo limits set. Pick a category with spending below or use the “New limit” button.\tNingún límite definido. Elige abajo una categoría con gastos o usa el botón “Nuevo límite”.\nNenhum vencimento neste mês.\tNothing due this month.\tNingún vencimiento este mes.\nNenhuma assinatura. Streaming, nuvem e aplicativos entram aqui.\tNo subscriptions. Streaming, cloud and apps go here.\tNinguna suscripción. Streaming, nube y aplicaciones entran aquí.\nNenhuma ação ainda. Digite o código abaixo para começar.\tNo stocks yet. Type a ticker below to start.\tNinguna acción todavía. Escribe el código abajo para empezar.\nNenhuma compra nesta fatura.\tNo purchases on this bill.\tNinguna compra en esta factura.\nNenhuma compra parcelada em andamento neste cartão.\tNo installment purchases in progress on this card.\tNinguna compra en cuotas en curso en esta tarjeta.\nNenhuma compra parcelada em andamento.\tNo installment purchases in progress.\tNinguna compra en cuotas en curso.\nNenhuma compra parcelada lançada ainda. Use “Nova compra parcelada” no topo. Se a compra já está em andamento, escolha “Já estou pagando”.\tNo installment purchases yet. Use “New installment purchase” at the top. If it's already under way, choose “Already paying”.\tTodavía no hay compras en cuotas. Usa “Nueva compra en cuotas” arriba. Si la compra ya está en curso, elige “Ya estoy pagando”.\nNenhuma compra parcelada neste cartão.\tNo installment purchases on this card.\tNinguna compra en cuotas en esta tarjeta.\nNenhuma compra planejada.\tNo planned purchases.\tNinguna compra planificada.\nNenhuma compra quitada neste cartão.\tNo paid-off purchases on this card.\tNinguna compra saldada en esta tarjeta.\nNenhuma despesa em {MY}.\tNo expenses in {MY}.\tNingún gasto en {MY}.\nNenhuma despesa fixa na categoria Assinaturas.\tNo recurring expenses in the Subscriptions category.\tNingún gasto fijo en la categoría Suscripciones.\nNenhuma despesa fixa.\tNo recurring expenses.\tNingún gasto fijo.\nNenhuma despesa neste mês.\tNo expenses this month.\tNingún gasto este mes.\nNenhuma operação registrada.\tNo trades recorded.\tNinguna operación registrada.\nNenhuma posição ainda. Use “Compra” para lançar o que você já tem.\tNo positions yet. Use “Purchase” to add what you already own.\tNinguna posición todavía. Usa “Compra” para registrar lo que ya tienes.\nNenhuma receita em {MY}.\tNo income in {MY}.\tNingún ingreso en {MY}.\nNenhuma receita fixa. Salário, VA e VR entram aqui.\tNo recurring income. Salary and meal/food vouchers go here.\tNingún ingreso fijo. Sueldo y vales de comida entran aquí.\nNo app ou site do banco, exporte a fatura ou o extrato em CSV e escolha o arquivo aqui. Você confere tudo antes de entrar.\tIn your bank's app or website, export the bill or statement as CSV and choose the file here. You review everything before it goes in.\tEn la app o el sitio del banco, exporta la factura o el extracto en CSV y elige el archivo aquí. Revisas todo antes de que entre.\nNo dia\tOn the day\tEn el día\nNome\tName\tNombre\nNome da meta\tGoal name\tNombre de la meta\nNome da nova categoria\tNew category name\tNombre de la nueva categoría\nNome de A a Z\tName A to Z\tNombre de A a Z\nNome de Z a A\tName Z to A\tNombre de Z a A\nNome do cartão\tCard name\tNombre de la tarjeta\nNome do cartão, dia em que a fatura fecha e dia em que vence.\tCard name, the day the bill closes and the day it's due.\tNombre de la tarjeta, día en que cierra la factura y día en que vence.\nNome do outro banco\tOther bank's name\tNombre del otro banco\nNova categoria de despesa\tNew expense category\tNueva categoría de gasto\nNova categoria de receita\tNew income category\tNueva categoría de ingreso\nNova compra no cartão\tNew card purchase\tNueva compra con tarjeta\nNova compra parcelada\tNew installment purchase\tNueva compra en cuotas\nNova compra planejada\tNew planned purchase\tNueva compra planificada\nNova despesa\tNew expense\tNuevo gasto\nNova despesa fixa\tNew recurring expense\tNuevo gasto fijo\nNova meta\tNew goal\tNueva meta\nNova operação\tNew trade\tNueva operación\nNova receita\tNew income\tNuevo ingreso\nNova senha\tNew password\tNueva contraseña\nNovo cartão\tNew card\tNueva tarjeta\nNovo código de recuperação\tNew recovery code\tNuevo código de recuperación\nNovo fixo\tNew recurring item\tNuevo fijo\nNovo lançamento\tNew entry\tNuevo registro\nNovo limite\tNew limit\tNuevo límite\nNunca\tNever\tNunca\nNão consegui ler esse arquivo.\tCouldn't read that file.\tNo pude leer ese archivo.\nNão consegui ler esse arquivo. Escolha a cópia .json baixada por este controle.\tCouldn't read that file. Choose the .json backup downloaded from this tracker.\tNo pude leer ese archivo. Elige la copia .json descargada de este control.\nNão deu para buscar agora. Tente de novo em instantes.\tCouldn't fetch right now. Try again in a moment.\tNo se pudo buscar ahora. Intenta de nuevo en un momento.\nNão encontrei as colunas de data e valor.\tCouldn't find the date and amount columns.\tNo encontré las columnas de fecha y valor.\nNão encontrei as colunas de data e valor. O arquivo precisa ser um CSV exportado do banco.\tCouldn't find the date and amount columns. The file needs to be a CSV exported from the bank.\tNo encontré las columnas de fecha y valor. El archivo tiene que ser un CSV exportado del banco.\nNão foi possível carregar\tCouldn't load\tNo se pudo cargar\nNão foi possível falar com o CoinGecko agora.\tCouldn't reach CoinGecko right now.\tNo se pudo conectar con CoinGecko ahora.\nNão foi possível salvar agora. Verifique a conexão e tente de novo.\tCouldn't save right now. Check the connection and try again.\tNo se pudo guardar ahora. Revisa la conexión e intenta de nuevo.\nNão foi possível salvar: seu acesso a esta página é só de leitura.\tCouldn't save: you have read-only access to this page.\tNo se pudo guardar: tu acceso a esta página es solo de lectura.\nNão quero\tNo thanks\tNo, gracias\nNão uso cartão de crédito\tI don't use credit cards\tNo uso tarjeta de crédito\nNúmero de parcelas\tNumber of installments\tNúmero de cuotas\nO CoinGecko não está disponível para esta página.\tCoinGecko isn't available for this page.\tCoinGecko no está disponible para esta página.\nO CoinGecko não foi permitido nesta página.\tCoinGecko wasn't allowed on this page.\tCoinGecko no fue permitido en esta página.\nO CoinGecko não respondeu. Mantendo o último preço.\tCoinGecko didn't respond. Keeping the last price.\tCoinGecko no respondió. Se mantiene el último precio.\nO CoinGecko não trouxe a cotação do real agora. Tento de novo no próximo minuto.\tCoinGecko didn't return the real price now. Trying again next minute.\tCoinGecko no trajo la cotización en reales ahora. Intento de nuevo en el próximo minuto.\nO CoinGecko recusou a consulta.\tCoinGecko refused the request.\tCoinGecko rechazó la consulta.\nO CoinGecko respondeu num formato que a página não entendeu.\tCoinGecko answered in a format the page didn't understand.\tCoinGecko respondió en un formato que la página no entendió.\nO arquivo não tem linhas de lançamento.\tThe file has no transaction lines.\tEl archivo no tiene líneas de movimientos.\nO código antigo deixa de valer. Confirme com sua senha.\tThe old code stops working. Confirm with your password.\tEl código anterior deja de valer. Confirma con tu contraseña.\nO espaço de dados desta página acabou. Apague itens antigos para continuar.\tThis page is out of data space. Delete old items to continue.\tSe acabó el espacio de datos de esta página. Borra elementos antiguos para continuar.\nO interruptor no pé do menu troca entre claro e escuro. Aqui ficam as opções completas.\tThe switch at the bottom of the menu toggles light and dark. Full options are here.\tEl interruptor al pie del menú cambia entre claro y oscuro. Aquí están todas las opciones.\nO que entra e sai todo mês sem você precisar lançar de novo.\tWhat comes in and goes out every month without entering it again.\tLo que entra y sale cada mes sin que tengas que registrarlo de nuevo.\nO que sai no mês, quanto é de cartão, quanto sai da conta e quanto ainda falta pagar.\tWhat goes out this month, how much is on cards, how much from the account and how much is still left to pay.\tLo que sale en el mes, cuánto es de tarjeta, cuánto sale de la cuenta y cuánto falta pagar.\nO que vence\tWhat's due\tLo que vence\nO total das faturas do mês e quanto do limite já foi usado.\tThe month's bill total and how much of the limit is used.\tEl total de las facturas del mes y cuánto del límite ya se usó.\nO total que entra no mês e de onde ele vem.\tThe month's total income and where it comes from.\tEl total que entra en el mes y de dónde viene.\nO usuário precisa ter de {N} a {N} letras ou números, sem espaços.\tThe username needs {N} to {N} letters or numbers, no spaces.\tEl usuario debe tener de {N} a {N} letras o números, sin espacios.\nOcultar senha\tHide password\tOcultar contraseña\nOcultar valores\tHide amounts\tOcultar valores\nOcultar valores na tela\tHide amounts on screen\tOcultar valores en pantalla\nOnde você mais gasta?\tWhere do you spend the most?\t¿Dónde gastas más?\nOpcional.\tOptional.\tOpcional.\nOpcional. Entram no preço médio.\tOptional. Included in the average price.\tOpcional. Entran en el precio medio.\nOpcional. Use sinal de menos para queda, como {N}.\tOptional. Use a minus sign for a drop, like {N}.\tOpcional. Usa signo menos para una caída, como {N}.\nOperação\tTrade\tOperación\nOrdem do menu\tMenu order\tOrden del menú\nOrdenar\tSort\tOrdenar\nOrdenar por\tSort by\tOrdenar por\nOrdenar por data da compra\tSort by purchase date\tOrdenar por fecha de compra\nOrdenar por descrição\tSort by description\tOrdenar por descripción\nOrdenar por falta pagar\tSort by left to pay\tOrdenar por falta pagar\nOrdenar por parcela\tSort by installment\tOrdenar por cuota\nOrdenar por termina\tSort by end\tOrdenar por fin\nOrdenar por valor\tSort by amount\tOrdenar por valor\nOrdenar por valor total\tSort by total\tOrdenar por valor total\nOrdenar por vencimento\tSort by due date\tOrdenar por vencimiento\nOrganize por valor, data da compra ou fim das parcelas.\tSort by amount, purchase date or last installment.\tOrdena por valor, fecha de compra o fin de las cuotas.\nOrganize por vencimento, valor ou nome. Também dá para clicar no título das colunas.\tSort by due date, amount or name. You can also click the column headers.\tOrdena por vencimiento, valor o nombre. También puedes hacer clic en el título de las columnas.\nOrçamento\tBudget\tPresupuesto\nOs cartões de crédito que você usa. Cada um precisa do dia em que a fatura fecha e do dia em que vence.\tThe credit cards you use. Each needs the day the bill closes and the day it's due.\tLas tarjetas de crédito que usas. Cada una necesita el día en que cierra la factura y el día en que vence.\nOs dados da sua planilha estão prontos para entrar\tYour spreadsheet data is ready to go in\tLos datos de tu planilla están listos para entrar\nOs dois dias aparecem na fatura ou no app do banco.\tBoth days are on the bill or in the bank's app.\tLos dos días aparecen en la factura o en la app del banco.\nOs tutoriais voltam a aparecer em cada página.\tTutorials will show again on each page.\tLos tutoriales vuelven a aparecer en cada página.\nOs tutoriais vão aparecer de novo na primeira visita a cada página.\tTutorials will show again on the first visit to each page.\tLos tutoriales aparecerán de nuevo en la primera visita a cada página.\nOutras compras do cartão\tOther card purchases\tOtras compras de la tarjeta\nOutras despesas\tOther expenses\tOtros gastos\nOutras receitas\tOther income\tOtros ingresos\nOutro banco\tOther bank\tOtro banco\nPDF ainda não é lido aqui. Exporte em CSV ou use “Lançar à mão”.\tPDF can't be read here yet. Export as CSV or use “Enter by hand”.\tAquí todavía no se lee PDF. Exporta en CSV o usa “Registrar a mano”.\nPDF ainda não é lido aqui. Se só tiver o PDF, use “Lançar à mão”.\tPDF can't be read here yet. If you only have the PDF, use “Enter by hand”.\tAquí todavía no se lee PDF. Si solo tienes el PDF, usa “Registrar a mano”.\nPaga\tPaid\tPagada\nPagamento\tPayment\tPago\nPara as que já estão no meio, escolha “Já estou pagando” e informe a data da compra.\tFor ones already under way, choose “Already paying” and enter the purchase date.\tPara las que ya están a mitad de camino, elige “Ya estoy pagando” e ingresa la fecha de compra.\nPara cumprir os prazos\tTo meet the deadlines\tPara cumplir los plazos\nPara onde vai o dinheiro\tWhere the money goes\tA dónde va el dinero\nPara onde vão os lançamentos\tWhere the entries go\tA dónde van los registros\nPara saber\tGood to know\tPara saber\nPara salário, aluguel, assinaturas e outras contas fixas.\tFor salary, rent, subscriptions and other fixed bills.\tPara sueldo, alquiler, suscripciones y otras cuentas fijas.\nParcela\tInstallment\tCuota\nParcela no mês\tInstallment this month\tCuota del mes\nParcelamentos\tInstallments\tCuotas\nParcelas\tInstallments\tCuotas\nParcelas a pagar nos próximos {N} meses\tInstallments to pay in the next {N} months\tCuotas por pagar en los próximos {N} meses\nParcelas de\tInstallments for\tCuotas de\nParcelas de {M}\t{M} installments\tCuotas de {M}\nParcelas na fatura de {M}\tInstallments on the {M} bill\tCuotas en la factura de {M}\nParcelas são despesas já decididas. Quanto menos parcelas abertas, mais folga nos próximos meses.\tInstallments are spending already committed. The fewer open installments, the more room in the coming months.\tLas cuotas son gastos ya decididos. Cuantas menos cuotas abiertas, más holgura en los próximos meses.\nParte dos seus dados não carregou. Recarregue a página para tentar de novo.\tSome of your data didn't load. Reload the page to try again.\tParte de tus datos no cargó. Recarga la página para intentar de nuevo.\nPassaram do limite\tOver the limit\tSuperaron el límite\nPasso {N} de {N}\tStep {N} of {N}\tPaso {N} de {N}\nPela data da compra\tBy purchase date\tPor la fecha de compra\nPela parcela atual\tBy current installment\tPor la cuota actual\nPelo menos {N} caracteres.\tAt least {N} characters.\tAl menos {N} caracteres.\nPelo menos {N} caracteres. Quanto maior, mais segura.\tAt least {N} characters. Longer is safer.\tAl menos {N} caracteres. Cuanto más larga, más segura.\nPerda\tLoss\tPérdida\nPermitir\tAllow\tPermitir\nPeríodo\tPeriod\tPeríodo\nPets\tPets\tMascotas\nPlanejada\tPlanned\tPlanificada\nPor cartão\tBy card\tPor tarjeta\nPosições\tPositions\tPosiciones\nPrazo\tDeadline\tPlazo\nPrecisam da sua decisão\tNeed your decision\tNecesitan tu decisión\nPreencha seu nome.\tEnter your name.\tEscribe tu nombre.\nPreencha usuário e código.\tEnter username and code.\tCompleta usuario y código.\nPreencha usuário e senha.\tEnter username and password.\tCompleta usuario y contraseña.\nPreencha: descrição.\tFill in: description.\tCompleta: descripción.\nPreencha: nome da meta.\tFill in: goal name.\tCompleta: nombre de la meta.\nPresente recebido\tGift received\tRegalo recibido\nPresentes\tGifts\tRegalos\nPreço\tPrice\tPrecio\nPreço médio\tAverage price\tPrecio medio\nPreço por unidade (R$)\tPrice per unit (R$)\tPrecio por unidad (R$)\nPreço-alvo\tTarget price\tPrecio objetivo\nPrincipal índice da B3\tB3's main index\tPrincipal índice de la B3\nProteja o acesso e esconda os números quando tiver alguém por perto.\tProtect access and hide the numbers when someone's nearby.\tProtege el acceso y oculta los números cuando haya alguien cerca.\nPróxima fatura\tNext bill\tPróxima factura\nPróximas faturas\tUpcoming bills\tPróximas facturas\nPróximo\tNext\tSiguiente\nPróximo mês\tNext month\tMes siguiente\nPróximos {N} meses\tNext {N} months\tPróximos {N} meses\nPular mês\tSkip month\tSaltar mes\nPular tutorial\tSkip tutorial\tSaltar tutorial\nPágina ao entrar\tStart page\tPágina al entrar\nQuantidade\tQuantity\tCantidad\nQuanto da sua renda sobra?\tHow much of your income is left?\t¿Cuánto de tu ingreso sobra?\nQuanto das próximas faturas já está comprometido com parcelas.\tHow much of the upcoming bills is already committed to installments.\tCuánto de las próximas facturas ya está comprometido con cuotas.\nQuanto dos gastos é fixo?\tHow much of your spending is fixed?\t¿Cuánto de los gastos es fijo?\nQuanto entrou, quanto saiu e quanto sobrou. As faturas de cartão contam no mês em que vencem.\tWhat came in, what went out and what's left. Card bills count in the month they're due.\tCuánto entró, cuánto salió y cuánto sobró. Las facturas de tarjeta cuentan en el mes en que vencen.\nQuanto falta pagar e quando você fica livre das parcelas.\tHow much is left to pay and when you're free of installments.\tCuánto falta pagar y cuándo quedas libre de las cuotas.\nQuanto já está comprometido em parcelas?\tHow much is already committed to installments?\t¿Cuánto ya está comprometido en cuotas?\nQuanto os cartões levam da renda?\tHow much of your income goes to cards?\t¿Cuánto del ingreso se llevan las tarjetas?\nQuanto quer juntar (R$)\tHow much you want to save (R$)\tCuánto quieres juntar (R$)\nQuanto vai em assinaturas?\tHow much goes to subscriptions?\t¿Cuánto va en suscripciones?\nQuanto você investiu, quanto vale hoje e o resultado.\tHow much you invested, what it's worth today and the result.\tCuánto invertiste, cuánto vale hoy y el resultado.\nQuanto você já guardou para seus objetivos.\tHow much you've already saved for your goals.\tCuánto ya ahorraste para tus objetivos.\nQuanto você planejou gastar e quanto já gastou no mês.\tHow much you planned to spend and how much you've spent this month.\tCuánto planeaste gastar y cuánto ya gastaste en el mes.\nQuitadas\tPaid off\tSaldadas\nReceita\tIncome\tIngreso\nReceita fixa\tRecurring income\tIngreso fijo\nReceitas\tIncome\tIngresos\nReceitas de\tIncome for\tIngresos de\nReceitas de {MY}: {V}\tIncome for {MY}: {V}\tIngresos de {MY}: {V}\nReceitas de {M}\t{M} income\tIngresos de {M}\nReceitas do mês\tThis month's income\tIngresos del mes\nReceitas fixas\tRecurring income\tIngresos fijos\nReceitas nos últimos {N} meses\tIncome over the last {N} months\tIngresos en los últimos {N} meses\nRecolher deixa mais espaço para os números.\tCollapsing leaves more room for the numbers.\tContraer deja más espacio para los números.\nRecolher menu\tCollapse menu\tContraer menú\nReconecte o CoinGecko nas configurações de conectores do Claude.\tReconnect CoinGecko in Claude's connector settings.\tVuelve a conectar CoinGecko en la configuración de conectores de Claude.\nRecuperar a senha\tRecover password\tRecuperar la contraseña\nReembolso\tReimbursement\tReembolso\nReferência comum: até {N}% da renda nas faturas. Acima de {N}%, o cartão começa a apertar o mês.\tCommon benchmark: up to {N}% of income on card bills. Above {N}%, cards start squeezing the month.\tReferencia común: hasta el {N}% del ingreso en facturas. Por encima del {N}%, la tarjeta empieza a apretar el mes.\nReferência comum: guardar pelo menos {N}% do que entra. Entre {N}% e {N}% já pede atenção.\tCommon benchmark: save at least {N}% of what comes in. Between {N}% and {N}% needs attention.\tReferencia común: ahorrar al menos el {N}% de lo que entra. Entre el {N}% y el {N}% ya pide atención.\nReferência comum: manter os gastos fixos abaixo de {N}% da renda, para sobrar espaço para imprevistos.\tCommon benchmark: keep fixed costs below {N}% of income, leaving room for the unexpected.\tReferencia común: mantener los gastos fijos por debajo del {N}% del ingreso, para que quede margen para imprevistos.\nRegistrar compra\tRecord purchase\tRegistrar compra\nRegistrar venda\tRecord sale\tRegistrar venta\nRegistre quanto você guardou ou tirou desta meta.\tRecord how much you put into or took out of this goal.\tRegistra cuánto guardaste o retiraste de esta meta.\nRegistre um gasto. Se for no cartão, ele vai para a fatura certa sozinho.\tRecord a purchase. If it's on a card, it goes to the right bill by itself.\tRegistra un gasto. Si es con tarjeta, va solo a la factura correcta.\nRemover cartão\tRemove card\tQuitar tarjeta\nRenda extra\tExtra income\tIngreso extra\nRendimentos\tInterest earned\tRendimientos\nRepetir todo mês\tRepeat every month\tRepetir cada mes\nRepita a nova senha\tRepeat the new password\tRepite la nueva contraseña\nRepita a senha\tRepeat the password\tRepite la contraseña\nReserva de emergência\tEmergency fund\tFondo de emergencia\nRestaurantes e delivery\tRestaurants and delivery\tRestaurantes y delivery\nRestaurar\tRestore\tRestaurar\nRestaurar cópia de segurança\tRestore backup\tRestaurar copia de seguridad\nRestaurar uma cópia\tRestore a backup\tRestaurar una copia\nRestituição do IR\tTax refund\tDevolución de impuestos\nResultado\tResult\tResultado\nResumo\tSummary\tResumen\nResumo das despesas\tExpense summary\tResumen de gastos\nResumo das receitas\tIncome summary\tResumen de ingresos\nResumo do mês\tMonth summary\tResumen del mes\nRetirar\tWithdraw\tRetirar\nRever\tReview\tRevisar\nRever todos os tutoriais\tReplay all tutorials\tVolver a ver todos los tutoriales\nRoupas e calçados\tClothes and shoes\tRopa y calzado\nSaem do sistema\tLeave the tracker\tSalen del sistema\nSaem em\tGoing out in\tSalen en\nSaem em {M}\tGoing out in {M}\tSalen en {M}\nSair\tSign out\tSalir\nSair da conta\tSign out\tCerrar sesión\nSaldo do mês\tMonth balance\tSaldo del mes\nSalvar\tSave\tGuardar\nSalário\tSalary\tSueldo\nSalário, VA, VR, assinaturas e contas que se repetem todo mês.\tSalary, meal vouchers, subscriptions and bills that repeat every month.\tSueldo, vales de comida, suscripciones y cuentas que se repiten cada mes.\nSalário, vale e outras entradas de todo mês.\tSalary, vouchers and other monthly income.\tSueldo, vales y otros ingresos de cada mes.\nSalário, {N}º, PLR, restituição, vendas: tudo entra por aqui.\tSalary, 13th salary, profit sharing, refunds, sales: it all goes in here.\tSueldo, aguinaldo, participación, devoluciones, ventas: todo entra por aquí.\nSaudável\tHealthy\tSaludable\nSaúde\tHealth\tSalud\nSe a compra já começou, escolha “Já estou pagando” e informe a data da compra.\tIf the purchase already started, choose “Already paying” and enter the purchase date.\tSi la compra ya empezó, elige “Ya estoy pagando” e ingresa la fecha de compra.\nSe nada mudar, {M}, {M} e {M} terminam com {V} de sobra no total.\tIf nothing changes, {M}, {M} and {M} end with {V} left over in total.\tSi nada cambia, {M}, {M} y {M} terminan con {V} de sobra en total.\nSegurança e privacidade\tSecurity and privacy\tSeguridad y privacidad\nSegure a alça à esquerda e arraste para mudar a ordem. Desligue uma página para tirá-la do menu.\tHold the handle on the left and drag to change the order. Turn a page off to remove it from the menu.\tMantén presionada la manija de la izquierda y arrastra para cambiar el orden. Apaga una página para quitarla del menú.\nSeguros\tInsurance\tSeguros\nSem compras\tNo purchases\tSin compras\nSem conta conectada\tNo account connected\tSin cuenta conectada\nSem cotação ainda\tNo quote yet\tSin cotización todavía\nSem descrição\tNo description\tSin descripción\nSem despesas em {M}.\tNo expenses in {M}.\tSin gastos en {M}.\nSem limite em {M}\tNo limit in {M}\tSin límite en {M}\nSem mexer no site por esse tempo, ele pede a senha de novo.\tAfter this long without activity, it asks for the password again.\tTras ese tiempo sin usar el sitio, pide la contraseña de nuevo.\nSem o código não dá para recuperar a senha por aqui. O envio por e-mail ainda não está ligado.\tWithout the code you can't recover the password here. Email delivery isn't on yet.\tSin el código no se puede recuperar la contraseña aquí. El envío por correo todavía no está activado.\nSem prazo\tNo deadline\tSin plazo\nSenha\tPassword\tContraseña\nSenha atual\tCurrent password\tContraseña actual\nSenha incorreta.\tWrong password.\tContraseña incorrecta.\nSenha trocada.\tPassword changed.\tContraseña cambiada.\nSeu controle financeiro\tYour finance tracker\tTu control financiero\nSeu nome\tYour name\tTu nombre\nSeus cartões\tYour cards\tTus tarjetas\nSeus dados\tYour details\tTus datos\nSeus dados de acesso. O usuário é o que você digita para entrar.\tYour sign-in details. The username is what you type to sign in.\tTus datos de acceso. El usuario es lo que escribes para entrar.\nSeus dados estão demorando para carregar. O que aparece pode estar desatualizado.\tYour data is taking a while to load. What you see may be out of date.\tTus datos están tardando en cargar. Lo que aparece puede estar desactualizado.\nSeus dados ficam guardados nesta conta.\tYour data is kept in this account.\tTus datos quedan guardados en esta cuenta.\nSeus investimentos\tYour investments\tTus inversiones\nSeus lançamentos ficam salvos neste navegador, neste computador. Se você limpar os dados do navegador, usar outro navegador ou trocar de computador, eles não aparecem. Baixe uma cópia de segurança de vez em quando e guarde num lugar seguro.\tYour entries are saved in this browser on this computer. If you clear browser data, use another browser or switch computers, they won't show. Download a backup now and then and keep it somewhere safe.\tTus registros quedan guardados en este navegador, en esta computadora. Si borras los datos del navegador, usas otro navegador o cambias de computadora, no aparecen. Descarga una copia de seguridad de vez en cuando y guárdala en un lugar seguro.\nSeus objetivos\tYour goals\tTus objetivos\nSeções\tSections\tSecciones\nSistema\tSystem\tSistema\nSituação\tStatus\tSituación\nSituação da compra\tPurchase status\tSituación de la compra\nSobra dos fixos\tLeft after recurring\tSobra de los fijos\nSobra prevista\tExpected left over\tSobra prevista\nSobra prevista neste mês\tExpected left over this month\tSobra prevista este mes\nStreaming, nuvem e aplicativos. Use “Pular mês” quando um mês não for cobrado.\tStreaming, cloud and apps. Use “Skip month” when a month isn't charged.\tStreaming, nube y aplicaciones. Usa “Saltar mes” cuando un mes no se cobre.\nSua carteira\tYour portfolio\tTu cartera\nSua sessão expirou. Entre de novo no Claude.\tYour session expired. Sign in to Claude again.\tTu sesión expiró. Vuelve a entrar en Claude.\nSuas despesas por categoria, da maior para a menor.\tYour expenses by category, largest first.\tTus gastos por categoría, de mayor a menor.\nSuas receitas\tYour income\tTus ingresos\nSão {N} assinaturas, que somam {V} por ano. Vale revisar de tempos em tempos o que você ainda usa.\tThat's {N} subscriptions, adding up to {V} a year. It's worth checking now and then which ones you still use.\tSon {N} suscripciones, que suman {V} por año. Vale la pena revisar de vez en cuando cuáles todavía usas.\nSó os ícones\tIcons only\tSolo los íconos\nTambém dá para arrastar a borda direita do menu.\tYou can also drag the menu's right edge.\tTambién puedes arrastrar el borde derecho del menú.\nTaxas e corretagem (R$)\tFees and brokerage (R$)\tTasas y corretaje (R$)\nTela bloqueada\tScreen locked\tPantalla bloqueada\nTelefone\tPhone\tTeléfono\nTelefone (opcional)\tPhone (optional)\tTeléfono (opcional)\nTentar de novo\tTry again\tIntentar de nuevo\nTermina\tEnds\tTermina\nTermina antes\tEnds first\tTermina antes\nTermina depois\tEnds last\tTermina después\nTipo\tType\tTipo\nTodas\tAll\tTodas\nTodas as {N}\tAll {N}\tTodas las {N}\nTodos os cartões\tAll cards\tTodas las tarjetas\nToque em Atualizar para buscar\tTap Refresh to fetch\tToca Actualizar para buscar\nToque nos bancos dos seus cartões de crédito. Eles já aparecem na página Cartões. Dá para mudar depois em Configurações.\tTap the banks of your credit cards. They'll show on the Cards page right away. You can change them later in Settings.\tToca los bancos de tus tarjetas de crédito. Aparecen enseguida en la página Tarjetas. Puedes cambiarlos después en Configuración.\nToque num mês para ver a fatura dele sem sair de\tTap a month to see its bill without leaving\tToca un mes para ver su factura sin salir de\nToque num mês para ver a fatura dele sem sair de {M}.\tTap a month to see its bill without leaving {M}.\tToca un mes para ver su factura sin salir de {M}.\nTotal\tTotal\tTotal\nTotal nos {N} meses: {V}\tTotal over {N} months: {V}\tTotal en los {N} meses: {V}\nTransporte\tTransportation\tTransporte\nTrocar a senha\tChange password\tCambiar la contraseña\nTrocar senha\tChange password\tCambiar contraseña\nTudo em ordem neste mês.\tAll in order this month.\tTodo en orden este mes.\nTudo na tela acompanha o mês escolhido aqui. Use as setas para ir e voltar.\tEverything on screen follows the month chosen here. Use the arrows to go back and forth.\tTodo en la pantalla sigue el mes elegido aquí. Usa las flechas para ir y volver.\nTurquesa\tTurquoise\tTurquesa\nTutorial\tTutorial\tTutorial\nTutorial desta página\tThis page's tutorial\tTutorial de esta página\nTutorial nas páginas novas\tTutorial on new pages\tTutorial en las páginas nuevas\nUse o botão “Novo lançamento” para registrar receitas e despesas, ou cadastre seus gastos fixos na página Fixos.\tUse the “New entry” button to record income and expenses, or add your recurring costs on the Recurring page.\tUsa el botón “Nuevo registro” para registrar ingresos y gastos, o registra tus gastos fijos en la página Fijos.\nUse o código da B3, como PETR4, VALE3 ou KNRI11.\tUse the B3 ticker, like PETR4, VALE3 or KNRI11.\tUsa el código de la B3, como PETR4, VALE3 o KNRI11.\nUse o código de recuperação que apareceu quando a conta foi criada.\tUse the recovery code shown when the account was created.\tUsa el código de recuperación que apareció cuando se creó la cuenta.\nUse seu usuário e sua senha.\tUse your username and password.\tUsa tu usuario y tu contraseña.\nUse só letras e números no código do ativo, como PETR4 ou BTC.\tUse only letters and numbers in the asset code, like PETR4 or BTC.\tUsa solo letras y números en el código del activo, como PETR4 o BTC.\nUsuário\tUsername\tUsuario\nUsuário ou código incorretos.\tWrong username or code.\tUsuario o código incorrectos.\nUsuário ou e-mail\tUsername or email\tUsuario o correo\nUsuário ou senha incorretos.\tWrong username or password.\tUsuario o contraseña incorrectos.\nUsuário para entrar\tUsername to sign in\tUsuario para entrar\nValor\tAmount\tValor\nValor (R$)\tAmount (R$)\tValor (R$)\nValor atual\tCurrent value\tValor actual\nValor de cada parcela (R$)\tAmount of each installment (R$)\tValor de cada cuota (R$)\nValor por mês (R$)\tAmount per month (R$)\tValor por mes (R$)\nValor total\tTotal amount\tValor total\nValor, fechamento, vencimento e as compras da fatura. Marque como paga quando pagar.\tAmount, closing, due date and the bill's purchases. Mark it as paid when you pay.\tValor, cierre, vencimiento y las compras de la factura. Márcala como pagada cuando pagues.\nVariação no dia (%)\tChange today (%)\tVariación del día (%)\nVariáveis\tVariable\tVariables\nVence no dia\tDue on day\tVence el día\nVencida\tOverdue\tVencida\nVencimento\tDue date\tVencimiento\nVencimento mais distante\tLatest due date\tVencimiento más lejano\nVencimento mais próximo\tEarliest due date\tVencimiento más cercano\nVencimentos do mês\tDue this month\tVencimientos del mes\nVenda\tSale\tVenta\nVenda de bens\tSale of goods\tVenta de bienes\nVer e importar\tReview and import\tVer e importar\nVer fatura\tSee bill\tVer factura\nVer faturas\tSee bills\tVer facturas\nVer fixos\tSee recurring\tVer fijos\nVer insights\tSee insights\tVer insights\nVer orçamento\tSee budget\tVer presupuesto\nVer parcelamentos\tSee installments\tVer cuotas\nVer todas as {N} compras\tSee all {N} purchases\tVer las {N} compras\nVerde\tGreen\tVerde\nViagens\tTravel\tViajes\nVioleta\tViolet\tVioleta\nVisão geral\tOverview\tResumen general\nVocê ainda não baixou nenhuma cópia de segurança.\tYou haven't downloaded a backup yet.\tTodavía no descargaste ninguna copia de seguridad.\nVocê ainda não lançou investimentos. Na página Investimentos dá para registrar ações da B3 e criptomoedas, com preço médio e resultado.\tYou haven't entered investments yet. On the Investments page you can record B3 stocks and crypto, with average price and result.\tTodavía no registraste inversiones. En la página Inversiones puedes registrar acciones de la B3 y criptomonedas, con precio medio y resultado.\nVocê está vendo esta página sem permissão para salvar dados.\tYou're viewing this page without permission to save data.\tEstás viendo esta página sin permiso para guardar datos.\nVocê tem reserva de emergência?\tDo you have an emergency fund?\t¿Tienes un fondo de emergencia?\nVolta para a tela de entrada, onde outra pessoa pode entrar na conta dela.\tGoes back to the sign-in screen, where someone else can sign in to their account.\tVuelve a la pantalla de entrada, donde otra persona puede entrar en su cuenta.\nVoltar\tBack\tVolver\nVoltar ao padrão\tReset to default\tVolver al predeterminado\naberta · vence {D}\topen · due {D}\tabierta · vence el {D}\naguardando a cotação\twaiting for the quote\tesperando la cotización\nantes dos gastos variáveis e das parcelas\tbefore variable spending and installments\tantes de los gastos variables y las cuotas\ncompras parceladas\tinstallment purchases\tcompras en cuotas\ncusto das posições abertas\tcost of open positions\tcosto de las posiciones abiertas\ndesde {MA}\tsince {MA}\tdesde {MA}\ndespesas\texpenses\tgastos\ndespesas acima das receitas\texpenses above income\tgastos por encima de los ingresos\nem {N}x\tin {N}x\ten {N}x\nem todos os cartões, a partir de {A}\ton all cards, from {A}\ten todas las tarjetas, desde {A}\nem uso\tin use\ten uso\nestimada\testimated\testimada\nfaturas e contas do mês\tthe month's bills and payments\tfacturas y cuentas del mes\nfaturas não pagas e contas a vencer\tunpaid bills and payments coming due\tfacturas no pagadas y cuentas por vencer\nfecha em {D}\tcloses {D}\tcierra el {D}\nfinanceiro\ttracker\tfinanciero\nfixa\trecurring\tfija\njá cadastrado\talready added\tya registrado\nnenhum cartão\tno cards\tninguna tarjeta\nnenhum limite definido\tno limits set\tningún límite definido\nnenhuma categoria\tno categories\tninguna categoría\nnenhuma fatura\tno bills\tninguna factura\nnenhuma meta criada\tno goals created\tninguna meta creada\nnenhuma parcela aberta\tno open installments\tninguna cuota abierta\nnenhuma receita extra no mês\tno extra income this month\tningún ingreso extra en el mes\nnenhuma receita fixa\tno recurring income\tningún ingreso fijo\no que sobra das receitas\twhat's left of income\tlo que sobra de los ingresos\nopcional\toptional\topcional\npelas últimas cotações\tat the latest quotes\tsegún las últimas cotizaciones\npor mês\tper month\tpor mes\npor mês, em {A}\tper month, in {A}\tpor mes, en {A}\npor mês, somando as metas\tper month, across all goals\tpor mes, sumando las metas\nreceitas menos despesas\tincome minus expenses\tingresos menos gastos\nreceitas menos despesas em {A}\tincome minus expenses in {A}\tingresos menos gastos en {A}\nse não fizer novas compras parceladas\tif you make no new installment purchases\tsi no haces nuevas compras en cuotas\nsem compras · vence {D}\tno purchases · due {D}\tsin compras · vence el {D}\nsem valores em {A}\tno amounts in {A}\tsin valores en {A}\nsomando todos os cartões\tacross all cards\tsumando todas las tarjetas\nvariação do dia\tchange today\tvariación del día\nvencem neste mês\tdue this month\tvencen este mes\n{C} · fecha dia {N} · vence dia {N}\t{C} · closes on the {N}th · due on the {N}th\t{C} · cierra el día {N} · vence el día {N}\n{MA}\t{MA}\t{MA}\n{MY}\t{MY}\t{MY}\n{A}\t{A}\t{A}\n{MY}: {N}% de sobra\t{MY}: {N}% left over\t{MY}: {N}% de sobra\n{MY}: {V}\t{MY}: {V}\t{MY}: {V}\n{N} assinaturas por mês\t{N} subscriptions per month\t{N} suscripciones por mes\n{N} cartão\t{N} card\t{N} tarjeta\n{N} cartões\t{N} cards\t{N} tarjetas\n{N} de {N}\t{N} of {N}\t{N} de {N}\n{N} faturas\t{N} bills\t{N} facturas\n{N} itens\t{N} items\t{N} ítems\n{N} item\t{N} item\t{N} ítem\n{N} itens · fecha em {D}\t{N} items · closes {D}\t{N} ítems · cierra el {D}\n{N} mil\t{N}k\t{N} mil\n{N} parcela\t{N} installment\t{N} cuota\n{N} parcelas\t{N} installments\t{N} cuotas\n{N}% das receitas do mês\t{N}% of the month's income\t{N}% de los ingresos del mes\n{N}% no dia\t{N}% today\t{N}% en el día\n{N}º salário\t{N}th salary\tAguinaldo\n{V} das despesas de {M} se repetem todo mês ou são parcelas. Os outros {V} variam, e é neles que dá para cortar mais rápido.\t{V} of {M} expenses repeat every month or are installments. The other {V} vary, and that's where you can cut fastest.\t{V} de los gastos de {M} se repiten cada mes o son cuotas. Los otros {V} varían, y es ahí donde se puede recortar más rápido.\n{V} em {M}, {N}% de tudo o que saiu.\t{V} in {M}, {N}% of everything spent.\t{V} en {M}, el {N}% de todo lo que salió.\n{V} gastos\t{V} spent\t{V} gastados\n{V} na conta e {V} no cartão\t{V} from the account and {V} on cards\t{V} en la cuenta y {V} en la tarjeta\n{V} por mês\t{V} per month\t{V} por mes\n· {N} item\t· {N} item\t· {N} ítem\n· {N} itens\t· {N} items\t· {N} ítems\nÉ assim que ele aparece no controle.\tThis is how it appears in the tracker.\tAsí aparece en el control.\nÉ o que falta pagar das compras parceladas, contando de {M}. Você fica livre de todas as parcelas em {MY}.\tThat's what's left to pay on installment purchases, counting from {M}. You'll be free of all installments in {MY}.\tEs lo que falta pagar de las compras en cuotas, contando desde {M}. Quedas libre de todas las cuotas en {MY}.\nÉ o tamanho de reserva sugerido para as suas despesas médias de {V} por mês: de {N} a {N} meses. Ela cobre imprevistos, como perda de renda ou um conserto.\tThat's the suggested fund size for your average expenses of {V} a month: {N} to {N} months. It covers the unexpected, like losing income or a repair.\tEs el tamaño de reserva sugerido para tus gastos promedio de {V} por mes: de {N} a {N} meses. Cubre imprevistos, como la pérdida de ingresos o una reparación.\nÉ uma prévia, com as parcelas e os fixos já lançados.\tIt's a preview, with installments and recurring items already entered.\tEs una vista previa, con las cuotas y los fijos ya registrados.\nÍndices e ações vêm da web, com atraso de pelo menos {N} minutos.\tIndices and stocks come from the web, delayed at least {N} minutes.\tLos índices y las acciones vienen de la web, con un retraso de al menos {N} minutos.\nÍndices e cotações atualizados.\tIndices and quotes updated.\tÍndices y cotizaciones actualizados.\nÍndigo\tIndigo\tÍndigo\nÚltima busca em {D} {H}. Índices e ações da web, com atraso de pelo menos {N} minutos.\tLast fetched {D} {H}. Indices and stocks from the web, delayed at least {N} minutes.\tÚltima búsqueda el {D} a las {H}. Índices y acciones de la web, con un retraso de al menos {N} minutos.\nÚltimo acesso\tLast access\tÚltimo acceso\n“Igual ao sistema” segue o claro ou escuro do seu aparelho.\t“Same as system” follows your device's light or dark setting.\t“Igual al sistema” sigue el modo claro u oscuro de tu dispositivo.\n⇪ Caps Lock está ligado\t⇪ Caps Lock is on\t⇪ Bloq Mayús está activado\njan\tJan\tene\nfev\tFeb\tfeb\nmar\tMar\tmar\nabr\tApr\tabr\nmai\tMay\tmay\njun\tJun\tjun\njul\tJul\tjul\nago\tAug\tago\nset\tSep\tsep\nout\tOct\toct\nnov\tNov\tnov\ndez\tDec\tdic\nMercado hoje\tMarket today\tMercado hoy\nIdioma\tLanguage\tIdioma\nO idioma dos textos do controle. Os valores continuam em reais.\tThe language of the tracker's text. Amounts stay in reais.\tEl idioma de los textos del control. Los valores siguen en reales.\nDesfazer\tUndo\tDeshacer\nFatura marcada como paga.\tBill marked as paid.\tFactura marcada como pagada.\nFatura desmarcada.\tBill marked as unpaid.\tFactura desmarcada.\nDe cada {V} que entram em {M}, sobram {V}.\tOf every {V} that comes in during {M}, {V} is left.\tDe cada {V} que entran en {M}, sobran {V}.\nSe nada mudar, {M}, {M} e {M} terminam com {V} de falta no total.\tIf nothing changes, {M}, {M} and {M} end {V} short in total.\tSi nada cambia, {M}, {M} y {M} terminan con {V} de falta en total.\nNos {N} meses anteriores a média foi {V}.\tOver the previous {N} months the average was {V}.\tEn los {N} meses anteriores el promedio fue {V}.\nNos {N} meses anteriores não houve gasto nessa categoria.\tThere was no spending in this category over the previous {N} months.\tEn los {N} meses anteriores no hubo gastos en esta categoría.\nSua reserva cobre quantos meses?\tHow many months does your fund cover?\t¿Cuántos meses cubre tu reserva?\n{N} mês\t{N} month\t{N} mes\n{N} meses\t{N} months\t{N} meses\nReferência comum: ter de {N} a {N} meses de despesas guardados num lugar seguro e fácil de sacar.\tCommon benchmark: keep {N} to {N} months of expenses somewhere safe and easy to withdraw.\tReferencia común: tener de {N} a {N} meses de gastos guardados en un lugar seguro y fácil de retirar.\nVer metas\tSee goals\tVer metas\nVer carteira\tSee portfolio\tVer cartera\nGanho de {V} ({N}%) sobre o que você pagou.\tGain of {V} ({N}%) on what you paid.\tGanancia de {V} ({N}%) sobre lo que pagaste.\nPerda de {V} ({N}%) sobre o que você pagou.\tLoss of {V} ({N}%) on what you paid.\tPérdida de {V} ({N}%) sobre lo que pagaste.\n{V} a {V}\t{V} to {V}\t{V} a {V}\nB3 {N}%, cripto {N}%\tB3 {N}%, crypto {N}%\tB3 {N}%, cripto {N}%\nNome do cartão {N}\tCard name {N}\tNombre de la tarjeta {N}\nPágina {N}\tPage {N}\tPágina {N}\n{N}% em {N} horas\t{N}% in {N} hours\t{N}% en {N} horas\nsem variação agora\tno change right now\tsin variación ahora\naguardando a busca\twaiting for the fetch\tesperando la búsqueda\nvariação indisponível\tchange unavailable\tvariación no disponible\nao vivo\tlive\ten vivo\natualizado às {H}\tupdated at {H}\tactualizado a las {H}\n{N}% no dia\t{N}% today\t{N}% en el día\nRemover\tRemove\tQuitar\ninformar preço\tenter price\tingresar precio\nToque em Atualizar para buscar a cotação.\tTap Refresh to fetch the quote.\tToca Actualizar para buscar la cotización.\nOs lançamentos com ela não mudam.\tEntries using it don't change.\tLos registros con ella no cambian.\nLançado em {MY}.\tAdded to {MY}.\tRegistrado en {MY}.\nLançamentos de {M} copiados.\t{M} entries copied.\tRegistros de {M} copiados.\nCole no Excel ou no Google Planilhas.\tPaste into Excel or Google Sheets.\tPega en Excel o en Hojas de cálculo de Google.\nConfira antes de importar\tReview before importing\tRevisa antes de importar\nImportar {N}\tImport {N}\tImportar {N}\n{N} lançamento novo.\t{N} new entry.\t{N} registro nuevo.\n{N} lançamentos novos.\t{N} new entries.\t{N} registros nuevos.\n{N} já estava no sistema e fica desmarcado.\t{N} was already in the tracker and is left unchecked.\t{N} ya estaba en el sistema y queda desmarcado.\n{N} já estavam no sistema e ficam desmarcados.\t{N} were already in the tracker and are left unchecked.\t{N} ya estaban en el sistema y quedan desmarcados.\n{N} pagamento ou estorno fica de fora.\t{N} payment or refund is left out.\t{N} pago o reembolso queda fuera.\n{N} pagamentos ou estornos ficam de fora.\t{N} payments or refunds are left out.\t{N} pagos o reembolsos quedan fuera.\n{N} lançamento marcado, somando {V} em despesas.\t{N} entry checked, totaling {V} in expenses.\t{N} registro marcado, que suma {V} en gastos.\n{N} lançamentos marcados, somando {V} em despesas.\t{N} entries checked, totaling {V} in expenses.\t{N} registros marcados, que suman {V} en gastos.\n{N} lançamento marcado.\t{N} entry checked.\t{N} registro marcado.\n{N} lançamentos marcados.\t{N} entries checked.\t{N} registros marcados.\n{N} lançamento importado.\t{N} entry imported.\t{N} registro importado.\n{N} lançamentos importados.\t{N} entries imported.\t{N} registros importados.\npagamento da fatura\tbill payment\tpago de la factura\nestorno ou crédito\trefund or credit\treembolso o crédito\nreceita\tincome\tingreso\nFatura do {C} de {MY}\t{C} bill for {MY}\tFactura de {C} de {MY}\nConta ou Pix (extrato)\tAccount or Pix (statement)\tCuenta o Pix (extracto)\nTentar de novo\tTry again\tIntentar de nuevo\nazul\tblue\tazul\nturquesa\tturquoise\tturquesa\nverde\tgreen\tverde\nvioleta\tviolet\tvioleta\níndigo\tindigo\tíndigo\ngrafite\tgraphite\tgrafito\nIgual ao sistema\tSame as system\tIgual al sistema\n{N}–{N} de {N}\t{N}–{N} of {N}\t{N}–{N} de {N}\nPróxima página\tNext page\tPágina siguiente\nPágina anterior\tPrevious page\tPágina anterior\nPáginas da fatura\tBill pages\tPáginas de la factura\nBuscar nesta fatura\tSearch this bill\tBuscar en esta factura\n{N} compra somando {V}\t{N} purchase totaling {V}\t{N} compra que suma {V}\n{N} compras somando {V}\t{N} purchases totaling {V}\t{N} compras que suman {V}\nNada encontrado com essa busca.\tNothing found for that search.\tNo se encontró nada con esa búsqueda.\ne\tand\ty\nLogo\tLogo\tLogo\nTrocar logo\tChange logo\tCambiar logo\nTirar logo\tRemove logo\tQuitar logo\nEscolha uma imagem PNG, JPG, WebP ou SVG.\tChoose a PNG, JPG, WebP or SVG image.\tElige una imagen PNG, JPG, WebP o SVG.\nA imagem passa de {N} MB. Escolha uma menor.\tThe image is over {N} MB. Choose a smaller one.\tLa imagen supera los {N} MB. Elige una más pequeña.\nNão consegui abrir essa imagem.\tCouldn't open that image.\tNo pude abrir esa imagen.\nA imagem ficou grande demais. Tente um arquivo mais simples.\tThe image came out too large. Try a simpler file.\tLa imagen quedó demasiado grande. Prueba con un archivo más simple.\nLogo do {C} aplicado.\t{C} logo applied.\tLogo de {C} aplicado.\nLogo do {C} removido.\t{C} logo removed.\tLogo de {C} eliminado.\n{C} · fecha dia {N} · vence dia {N} · limite {V}\t{C} · closes on the {N}th · due on the {N}th · limit {V}\t{C} · cierra el día {N} · vence el día {N} · límite {V}\nfecha dia {N}\tcloses on the {N}th\tcierra el día {N}\nvence dia {N}\tdue on the {N}th\tvence el día {N}\nlimite {V}\tlimit {V}\tlímite {V}\nDespesas: {V}.\tExpenses: {V}.\tGastos: {V}.\nReceitas: {V}.\tIncome: {V}.\tIngresos: {V}.\nIbovespa, IFIX e Nasdaq, e logo abaixo as ações que você quer acompanhar. Digite o código, como PETR4, e toque em Atualizar.\tIbovespa, IFIX and Nasdaq, with the stocks you want to watch right below. Type a ticker, like PETR4, and tap Refresh.\tIbovespa, IFIX y Nasdaq, y justo abajo las acciones que quieres seguir. Escribe el código, como PETR4, y toca Actualizar.\nCripto ao vivo pelo CoinGecko, em reais, atualizado às {H}.\tLive crypto from CoinGecko, in reais, updated at {H}.\tCripto en vivo de CoinGecko, en reales, actualizado a las {H}.\nBuscando os dados da B3 na brapi…\tFetching B3 data from brapi…\tBuscando los datos de la B3 en brapi…\nDados da B3 pela brapi, buscados em {D} {H}.\tB3 data from brapi, fetched {D} {H}.\tDatos de la B3 de brapi, buscados el {D} a las {H}.\nOs dados da B3 vêm da brapi. Toque em Atualizar para buscar.\tB3 data comes from brapi. Tap Refresh to fetch.\tLos datos de la B3 vienen de brapi. Toca Actualizar para buscar.\nBuscando na web. Pode levar até um minuto…\tSearching the web. This can take up to a minute…\tBuscando en la web. Puede tardar hasta un minuto…\nNasdaq pela busca na web, em {D} {H}, com atraso de pelo menos {N} minutos.\tNasdaq from web search, {D} {H}, delayed at least {N} minutes.\tNasdaq por búsqueda web, el {D} a las {H}, con un retraso de al menos {N} minutos.\nA Nasdaq vem da busca na web, com atraso de pelo menos {N} minutos.\tNasdaq comes from web search, delayed at least {N} minutes.\tLa Nasdaq viene de la búsqueda web, con un retraso de al menos {N} minutos.\nA busca de cotações não está disponível aqui. Nas posições, use “informar preço” para digitar a cotação.\tQuote search isn't available here. In your positions, use “enter price” to type the quote.\tLa búsqueda de cotizaciones no está disponible aquí. En las posiciones, usa “ingresar precio” para escribir la cotización.\nPara trazer o Ibovespa, o IFIX e as ações pela brapi, conecte o Brapi nos conectores do Claude e depois toque em Atualizar.\tTo get the Ibovespa, IFIX and stocks from brapi, connect Brapi in Claude's connectors, then tap Refresh.\tPara traer el Ibovespa, el IFIX y las acciones desde brapi, conecta Brapi en los conectores de Claude y luego toca Actualizar.\nA conta da brapi precisa ser conectada de novo. Abra as configurações do Claude, em Conectores, e entre de novo no Brapi.\tYour brapi account needs reconnecting. Open Claude's settings, go to Connectors, and sign in to Brapi again.\tLa cuenta de brapi necesita reconectarse. Abre la configuración de Claude, en Conectores, y vuelve a entrar en Brapi.\nEsta página precisa da sua permissão para usar o Brapi.\tThis page needs your permission to use Brapi.\tEsta página necesita tu permiso para usar Brapi.\nO Brapi não está disponível para esta página.\tBrapi isn't available for this page.\tBrapi no está disponible para esta página.\nO seu plano da brapi não cobre esta consulta. Veja os planos em brapi.dev.\tYour brapi plan doesn't cover this request. See plans at brapi.dev.\tTu plan de brapi no cubre esta consulta. Mira los planes en brapi.dev.\nO limite de consultas da brapi foi atingido. Tente de novo mais tarde.\tThe brapi request limit was reached. Try again later.\tSe alcanzó el límite de consultas de brapi. Intenta de nuevo más tarde.\nA brapi não trouxe cotação para esses códigos. Confira se estão certos.\tbrapi returned no quote for these tickers. Check that they're right.\tbrapi no trajo cotización para esos códigos. Revisa que estén bien.\nA brapi não respondeu agora. Tente de novo em instantes.\tbrapi didn't respond right now. Try again in a moment.\tbrapi no respondió ahora. Intenta de nuevo en un momento.\nA brapi pediu um token. Sem ele, só algumas ações de teste funcionam.\tbrapi asked for a token. Without one, only a few test stocks work.\tbrapi pidió un token. Sin él, solo funcionan algunas acciones de prueba.\nNão foi possível falar com a brapi. Verifique a internet e tente de novo.\tCouldn't reach brapi. Check your internet and try again.\tNo se pudo conectar con brapi. Revisa internet e intenta de nuevo.\nEnquanto isso, a página busca esses valores na web.\tMeanwhile, the page looks these values up on the web.\tMientras tanto, la página busca esos valores en la web.\nAbrir o Brapi nos conectores\tOpen Brapi in connectors\tAbrir Brapi en los conectores\nColocar token\tAdd token\tAgregar token\nColocar token da brapi\tAdd brapi token\tAgregar token de brapi\nTrocar o token da brapi\tChange brapi token\tCambiar el token de brapi\nToken da brapi\tbrapi token\tToken de brapi\nToken\tToken\tToken\nSem token, a brapi só libera algumas ações de teste, como PETR4, VALE3, ITUB4 e MGLU3. Crie um token grátis em brapi.dev, na área Chaves de API, e cole aqui. Ele fica salvo só neste navegador.\tWithout a token, brapi only allows a few test stocks, like PETR4, VALE3, ITUB4 and MGLU3. Create a free token at brapi.dev under API Keys and paste it here. It's saved only in this browser.\tSin token, brapi solo libera algunas acciones de prueba, como PETR4, VALE3, ITUB4 y MGLU3. Crea un token gratis en brapi.dev, en Claves de API, y pégalo aquí. Queda guardado solo en este navegador.\nToken salvo. Toque em Atualizar.\tToken saved. Tap Refresh.\tToken guardado. Toca Actualizar.\nToken removido.\tToken removed.\tToken eliminado.\nDados da B3 pela brapi e Nasdaq pela web atualizados.\tB3 data from brapi and Nasdaq from the web updated.\tDatos de la B3 de brapi y Nasdaq de la web actualizados.\nDados da B3 atualizados pela brapi.\tB3 data updated from brapi.\tDatos de la B3 actualizados desde brapi.\nAtualizado pela busca na web. Veja o aviso da brapi no quadro Mercado hoje.\tUpdated from web search. See the brapi notice in the Market today panel.\tActualizado por búsqueda web. Mira el aviso de brapi en el cuadro Mercado hoy.\nNão encontrei os valores agora. Veja o aviso no quadro Mercado hoje.\tCouldn't find the values right now. See the notice in the Market today panel.\tNo encontré los valores ahora. Mira el aviso en el cuadro Mercado hoy.\nA busca na web não está disponível nesta página.\tWeb search isn't available on this page.\tLa búsqueda web no está disponible en esta página.\nNão deu para buscar na web agora. Tente de novo em instantes.\tCouldn't search the web right now. Try again in a moment.\tNo se pudo buscar en la web ahora. Intenta de nuevo en un momento.\n{D} {H} · brapi\t{D} {H} · brapi\t{D} {H} · brapi\natualizado às {H} · brapi\tupdated at {H} · brapi\tactualizado a las {H} · brapi\natualizado às {H} · web\tupdated at {H} · web\tactualizado a las {H} · web\nIbovespa, IFIX e Nasdaq, e logo abaixo as ações que você quer acompanhar. Os dados da B3 vêm da brapi e a Nasdaq vem da busca na web.\tIbovespa, IFIX and Nasdaq, with the stocks you want to watch right below. B3 data comes from brapi and Nasdaq from web search.\tIbovespa, IFIX y Nasdaq, y justo abajo las acciones que quieres seguir. Los datos de la B3 vienen de brapi y la Nasdaq de la búsqueda web.\n{D} {H} · web\t{D} {H} · web\t{D} {H} · web\nsó no site, pela busca na web\tonly on the website, via web search\tsolo en el sitio, por búsqueda web\nNova assinatura\tNew subscription\tNueva suscripción\nVer despesas\tSee expenses\tVer gastos\nPor mês\tPer month\tPor mes\nPor ano\tPer year\tPor año\nNo cartão\tOn cards\tEn la tarjeta\nA mais cara\tMost expensive\tLa más cara\nse nada mudar\tif nothing changes\tsi nada cambia\nnenhuma assinatura\tno subscriptions\tninguna suscripción\n{N} assinatura em {M}\t{N} subscription in {M}\t{N} suscripción en {M}\n{N} assinaturas em {M}\t{N} subscriptions in {M}\t{N} suscripciones en {M}\n{V} na conta ou Pix\t{V} from account or Pix\t{V} en la cuenta o Pix\nSuas assinaturas\tYour subscriptions\tTus suscripciones\nQuanto vai por mês e por ano em streaming, nuvem e aplicativos.\tHow much goes to streaming, cloud and apps per month and per year.\tCuánto va por mes y por año en streaming, nube y aplicaciones.\nCada uma entra sozinha todo mês. Use Editar para mudar o valor e “Pular mês” quando um mês não for cobrado.\tEach one is added every month on its own. Use Edit to change the amount and “Skip month” when a month isn't charged.\tCada una entra sola cada mes. Usa Editar para cambiar el valor y “Saltar mes” cuando un mes no se cobre.\nCadastre uma assinatura nova. Salário e outras contas fixas ficam em Receitas e Despesas, com “Repetir todo mês”.\tAdd a new subscription. Salary and other fixed bills go in Income and Expenses, with “Repeat every month”.\tRegistra una suscripción nueva. El sueldo y otras cuentas fijas van en Ingresos y Gastos, con “Repetir cada mes”.\nStreaming, nuvem, aplicativos e clubes. Cada assinatura entra sozinha todo mês. Use “Pular mês” quando um mês não for cobrado. Salário e outras contas fixas ficam em Receitas e Despesas.\tStreaming, cloud, apps and clubs. Each subscription is added every month on its own. Use “Skip month” when a month isn't charged. Salary and other fixed bills are in Income and Expenses.\tStreaming, nube, aplicaciones y clubes. Cada suscripción entra sola cada mes. Usa “Saltar mes” cuando un mes no se cobre. El sueldo y otras cuentas fijas están en Ingresos y Gastos.\nLance o salário e as contas fixas\tAdd your salary and fixed bills\tRegistra el sueldo y las cuentas fijas\nUse “Novo lançamento” e marque “Repetir todo mês”. Streaming e aplicativos ficam em Assinaturas.\tUse “New entry” and check “Repeat every month”. Streaming and apps go in Subscriptions.\tUsa “Nuevo registro” y marca “Repetir cada mes”. Streaming y aplicaciones van en Suscripciones.\nUse o botão “Novo lançamento” para registrar receitas e despesas. Para salário e contas fixas, marque “Repetir todo mês”.\tUse the “New entry” button to record income and expenses. For salary and fixed bills, check “Repeat every month”.\tUsa el botón “Nuevo registro” para registrar ingresos y gastos. Para el sueldo y las cuentas fijas, marca “Repetir cada mes”.\nRecolher deixa mais espaço para os números. Para abrir, é só passar o mouse sobre os ícones.\tCollapsing leaves more room for the numbers. To open it, just hover over the icons.\tContraer deja más espacio para los números. Para abrirlo, solo pasa el mouse sobre los íconos.\nColocar foto\tAdd photo\tAgregar foto\nTrocar foto\tChange photo\tCambiar foto\nTirar foto\tRemove photo\tQuitar foto\nSem foto, o quadrado do topo do menu mostra as iniciais do seu nome.\tWithout a photo, the square at the top of the menu shows your initials.\tSin foto, el cuadrado de arriba del menú muestra las iniciales de tu nombre.\nEscolha uma foto em JPG, PNG ou WebP.\tChoose a JPG, PNG or WebP photo.\tElige una foto en JPG, PNG o WebP.\nA foto passa de {N} MB. Escolha uma menor.\tThe photo is over {N} MB. Choose a smaller one.\tLa foto supera los {N} MB. Elige una más pequeña.\nNão consegui abrir essa foto.\tCouldn't open that photo.\tNo pude abrir esa foto.\nFoto aplicada.\tPhoto applied.\tFoto aplicada.\nFoto removida. O menu volta a mostrar as iniciais.\tPhoto removed. The menu shows your initials again.\tFoto eliminada. El menú vuelve a mostrar las iniciales.\nCancelar\tCancel\tCancelar\nComprei\tBought\tCompré\nRemover cartão\tRemove card\tQuitar tarjeta\nPular mês\tSkip month\tSaltar mes\nFoto removida.\tPhoto removed.\tFoto eliminada.\n{N} assinatura em {A}\t{N} subscription in {A}\t{N} suscripción en {A}\n{N} assinaturas em {A}\t{N} subscriptions in {A}\t{N} suscripciones en {A}\nMais ações\tMore actions\tMás acciones\nAções\tActions\tAcciones\nEditar limite\tEdit limit\tEditar límite\nRemover limite\tRemove limit\tQuitar límite\nEditar meta\tEdit goal\tEditar meta\nExcluir meta\tDelete goal\tEliminar meta\nCancelar assinatura\tCancel subscription\tCancelar suscripción\nParar de acompanhar\tStop watching\tDejar de seguir\nColocar logo\tAdd logo\tAgregar logo\nEditar assinatura\tEdit subscription\tEditar suscripción\nEditar receita fixa\tEdit recurring income\tEditar ingreso fijo\nEditar despesa fixa\tEdit recurring expense\tEditar gasto fijo\nVocê está mexendo em {MY}.\tYou're editing {MY}.\tEstás editando {MY}.\nOnde vale a mudança\tWhere the change applies\tDónde vale el cambio\nSó em {MY}\tOnly in {MY}\tSolo en {MY}\nDe {MY} em diante\tFrom {MY} on\tDesde {MY} en adelante\nOs outros meses ficam como estão.\tThe other months stay as they are.\tLos otros meses quedan como están.\n{MY} e os meses seguintes mudam. Os anteriores ficam como estavam.\t{MY} and the following months change. Earlier months stay as they were.\t{MY} y los meses siguientes cambian. Los anteriores quedan como estaban.\nTodos os meses mudam.\tEvery month changes.\tTodos los meses cambian.\nPara trocar entre receita e despesa, escolha “De {MY} em diante”.\tTo switch between income and expense, choose “From {MY} on”.\tPara cambiar entre ingreso y gasto, elige “Desde {MY} en adelante”.\nNada para desfazer\tNothing to undo\tNada para deshacer\nÚltimas mudanças nesta sessão\tLatest changes this session\tÚltimos cambios en esta sesión\nDesfazer mudanças\tUndo changes\tDeshacer cambios\nLançamentos de {MY}\tEntries for {MY}\tRegistros de {MY}\nReceita ou despesa fixa\tRecurring income or expense\tIngreso o gasto fijo\nFatura paga ou não paga\tBill paid or unpaid\tFactura pagada o no pagada\nCartões, categorias e limites\tCards, categories and limits\tTarjetas, categorías y límites\nAlteração\tChange\tCambio\nPersonalizar esta página\tCustomize this page\tPersonalizar esta página\nEscolha o que aparece nesta página e em que ordem. Muda na hora e fica salvo na sua conta.\tChoose what shows on this page and in what order. It changes right away and is saved to your account.\tElige qué aparece en esta página y en qué orden. Cambia al instante y queda guardado en tu cuenta.\nBlocos da página\tPage blocks\tBloques de la página\nArrumação\tArrangement\tDisposición\nColunas\tColumns\tColumnas\nUma coluna\tOne column\tUna columna\nDuas colunas\tTwo columns\tDos columnas\nEm duas colunas, os quadros ficam lado a lado em telas largas. No celular continua uma coluna.\tWith two columns, panels sit side by side on wide screens. On phones it stays one column.\tEn dos columnas, los cuadros quedan lado a lado en pantallas anchas. En el celular sigue en una columna.\nPronto\tDone\tListo\nPágina de volta ao padrão.\tPage reset to default.\tPágina restablecida.\nDeixe pelo menos um bloco aparecendo.\tKeep at least one block visible.\tDeja al menos un bloque visible.\nFrase do mês\tMonth headline\tFrase del mes\nNúmeros do mês\tMonth numbers\tNúmeros del mes\nReceitas e despesas por mês\tIncome and expenses by month\tIngresos y gastos por mes\nCategorias e vencimentos\tCategories and due dates\tCategorías y vencimientos\nTexto de ajuda\tHelp text\tTexto de ayuda\nFaturas por mês\tBills by month\tFacturas por mes\nFaturas dos cartões\tCard bills\tFacturas de las tarjetas\nBotões de importar e novo cartão\tImport and new card buttons\tBotones de importar y nueva tarjeta\nFiltro por cartão\tCard filter\tFiltro por tarjeta\nNúmeros\tNumbers\tNúmeros\nGráfico das parcelas\tInstallments chart\tGráfico de las cuotas\nSuas metas\tYour goals\tTus metas\nResumo da carteira\tPortfolio summary\tResumen de la cartera\nTexto de abertura\tIntro text\tTexto de apertura\nCartões de insights\tInsight cards\tTarjetas de insights\nTexto de referência\tReference text\tTexto de referencia\nLayout\tLayout\tDiseño\nDensidade\tDensity\tDensidad\nCompacta mostra mais coisa na tela, com menos espaço entre os quadros.\tCompact shows more on screen, with less space between panels.\tCompacta muestra más en pantalla, con menos espacio entre los cuadros.\nConfortável\tComfortable\tCómoda\nCompacta\tCompact\tCompacta\nQuadros\tPanels\tCuadros\nO contorno dos quadros e dos cartões de números.\tThe outline of panels and number cards.\tEl contorno de los cuadros y de las tarjetas de números.\nCom borda\tWith border\tCon borde\nCom sombra\tWith shadow\tCon sombra\nPlanos\tFlat\tPlanos\nCantos\tCorners\tEsquinas\nArredondados ou mais retos.\tRounded or squarer.\tRedondeadas o más rectas.\nArredondados\tRounded\tRedondeadas\nRetos\tSquare\tRectas\nLargura\tWidth\tAncho\nEm telas grandes, usar toda a largura ou manter o conteúdo centralizado.\tOn large screens, use the full width or keep content centered.\tEn pantallas grandes, usar todo el ancho o mantener el contenido centrado.\nLimitada\tLimited\tLimitado\nTela inteira\tFull screen\tPantalla completa\nPáginas\tPages\tPáginas\nEscolha o que aparece em cada página e em que ordem. O mesmo botão fica no topo de cada página.\tChoose what shows on each page and in what order. The same button is at the top of every page.\tElige qué aparece en cada página y en qué orden. El mismo botón está arriba en cada página.\nBarras\tBars\tBarras\nLinhas\tLines\tLíneas\nSaldo\tBalance\tSaldo\nLista\tList\tLista\nProporção\tShare\tProporción\nEmpilhado\tStacked\tApilado\nLado a lado\tSide by side\tLado a lado\nQuanto falta\tLeft to pay\tCuánto falta\nTipo de gráfico\tChart type\tTipo de gráfico\nPeríodo\tPeriod\tPeríodo\nMeses futuros aparecem claros: são as parcelas e os fixos que já vão cair.\tFuture months appear lighter: they're installments and recurring items already coming.\tLos meses futuros aparecen más claros: son las cuotas y los fijos que ya van a caer.\nTotal das faturas\tBills total\tTotal de las facturas\nQuanto falta pagar nos próximos {N} meses\tLeft to pay over the next {N} months\tCuánto falta pagar en los próximos {N} meses\nHoje: {V}\tToday: {V}\tHoy: {V}\nOutras categorias\tOther categories\tOtras categorías\nProporção das despesas por categoria\tShare of expenses by category\tProporción de los gastos por categoría\nGráfico do saldo por mês\tChart of the balance by month\tGráfico del saldo por mes\nGráfico das faturas por mês\tChart of bills by month\tGráfico de las facturas por mes\nGráfico das parcelas a pagar por mês\tChart of installments to pay by month\tGráfico de las cuotas por pagar por mes\n{MY} (previsão)\t{MY} (forecast)\t{MY} (previsión)\nReceitas: {V}\tIncome: {V}\tIngresos: {V}\nDespesas: {V}\tExpenses: {V}\tGastos: {V}\nSaldo: {V}\tBalance: {V}\tSaldo: {V}\nTotal das faturas: {V}\tBills total: {V}\tTotal de las facturas: {V}\nTotal: {V}\tTotal: {V}\tTotal: {V}\nParcelas: {V}\tInstallments: {V}\tCuotas: {V}\nFalta pagar: {V}\tLeft to pay: {V}\tFalta pagar: {V}\n{C}: {V}\t{C}: {V}\t{C}: {V}\nSegurança da conta\tAccount security\tSeguridad de la cuenta\nSeus lançamentos ficam guardados no servidor, criptografados e separados por conta. Ninguém mais vê os seus dados.\tYour entries are stored on the server, encrypted and kept separate for each account. Nobody else sees your data.\tTus movimientos se guardan en el servidor, cifrados y separados por cuenta. Nadie más ve tus datos.\nTudo o que você lançar fica guardado na sua conta, no servidor.\tEverything you add is stored in your account, on the server.\tTodo lo que registres queda guardado en tu cuenta, en el servidor.\nAs cotações da B3 não estão configuradas no servidor. Avise o administrador do sistema.\tB3 quotes are not set up on the server. Let the system administrator know.\tLas cotizaciones de la B3 no están configuradas en el servidor. Avisa al administrador del sistema.\nAs outras sessões abertas da sua conta serão encerradas.\tYour account's other open sessions will be signed out.\tLas otras sesiones abiertas de tu cuenta se cerrarán.\nPelo menos 12 caracteres. Uma frase curta funciona bem.\tAt least 12 characters. A short phrase works well.\tAl menos 12 caracteres. Una frase corta funciona bien.\nSenha trocada. As outras sessões foram encerradas.\tPassword changed. Your other sessions were signed out.\tContraseña cambiada. Las otras sesiones se cerraron.\nDigite sua senha.\tEnter your password.\tEscribe tu contraseña.\nSem conexão com o servidor. Verifique a internet e tente de novo.\tNo connection to the server. Check your internet and try again.\tSin conexión con el servidor. Revisa internet e inténtalo de nuevo.\nSua sessão expirou. Entre de novo.\tYour session expired. Sign in again.\tTu sesión expiró. Vuelve a entrar.\nSenha incorreta.\tIncorrect password.\tContraseña incorrecta.\nTamanho da tela\tScreen size\tTamaño de pantalla\nO sistema detecta a tela e ajusta o layout: no notebook fica mais compacto, no monitor usa mais largura e letras maiores.\tThe system detects your screen and adjusts the layout: more compact on a laptop, wider with larger text on a monitor.\tEl sistema detecta la pantalla y ajusta el diseño: más compacto en el portátil, más ancho y con letras más grandes en el monitor.\nAutomático (recomendado)\tAutomatic (recommended)\tAutomático (recomendado)\nNotebook\tLaptop\tPortátil\nMonitor\tMonitor\tMonitor\nMonitor grande\tLarge monitor\tMonitor grande\nCelular\tPhone\tMóvil\nTablet\tTablet\tTableta\nEm uso agora:\tIn use now:\tEn uso ahora:\n· janela de {N} × {N} px\t· window of {N} × {N} px\t· ventana de {N} × {N} px\n(detectado: Notebook)\t(detected: Laptop)\t(detectado: Portátil)\n(detectado: Monitor)\t(detected: Monitor)\t(detectado: Monitor)\n(detectado: Monitor grande)\t(detected: Large monitor)\t(detectado: Monitor grande)\nO layout segue o tamanho da janela.\tThe layout follows the window size.\tEl diseño sigue el tamaño de la ventana.\nTamanho de tela fixado.\tScreen size fixed.\tTamaño de pantalla fijado.\nOs lançamentos ficam numa área privada da sua conta do Claude. Cada conta deste controle tem os seus, separados. A cópia de segurança leva os dados da conta aberta agora; no site, ela entra em Configurações, Seus dados, Restaurar uma cópia.\tYour entries are kept in a private area of your Claude account. Each account in this tracker has its own, kept apart. The backup copy takes the data of the account open now; on the website, restore it in Settings, Your data, Restore a copy.\tLos movimientos quedan en un área privada de tu cuenta de Claude. Cada cuenta de este control tiene los suyos, separados. La copia de seguridad lleva los datos de la cuenta abierta ahora; en el sitio, se restaura en Configuración, Tus datos, Restaurar una copia.\nEntre na sua conta antes de baixar a cópia.\tSign in to your account before downloading the copy.\tEntra en tu cuenta antes de descargar la copia.\nCópia baixada: {N} meses de lançamentos, {N} receitas e despesas fixas, {N} operações de investimento e {N} metas.\tCopy downloaded: {N} months of entries, {N} recurring income and expenses, {N} investment transactions and {N} goals.\tCopia descargada: {N} meses de movimientos, {N} ingresos y gastos fijos, {N} operaciones de inversión y {N} metas.\nA cópia não foi salva.\tThe copy was not saved.\tLa copia no se guardó.\nJá há uma confirmação aberta. Responda a ela e tente de novo.\tA confirmation is already open. Answer it and try again.\tYa hay una confirmación abierta. Respóndela e inténtalo de nuevo.\nCopie a cópia dos dados\tCopy your data backup\tCopia la copia de los datos\nEste aparelho não deixou baixar o arquivo. Copie o texto, cole no Bloco de Notas e salve como\tThis device didn't allow the download. Copy the text, paste it into Notepad and save it as\tEste dispositivo no permitió descargar el archivo. Copia el texto, pégalo en el Bloc de notas y guárdalo como\n. Tem {N} meses de lançamentos, {N} receitas e despesas fixas, {N} operações de investimento e {N} metas.\t. It has {N} months of entries, {N} recurring income and expenses, {N} investment transactions and {N} goals.\t. Tiene {N} meses de movimientos, {N} ingresos y gastos fijos, {N} operaciones de inversión y {N} metas.\nCopiar\tCopy\tCopiar\nCopiado.\tCopied.\tCopiado.\nSelecionei o texto. Use Ctrl+C para copiar.\tThe text is selected. Press Ctrl+C to copy.\tSeleccioné el texto. Usa Ctrl+C para copiar.\nCópia dos dados em texto\tData copy as text\tCopia de los datos en texto\nÚltima cópia baixada em {D}.\tLast copy downloaded on {D}.\tÚltima copia descargada el {D}.".split('\n')) { const [p, e, s] = l.split('\t'); if (p && e) I18N.set(p, {en: e, es: s || e}); }
const MES_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MES_L = {en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']};
const ABR_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const ABR_L = {en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']};
let LANG = (() => { try { const l = localStorage.getItem('cf.lang'); return l === 'en' || l === 'es' ? l : 'pt'; } catch { return 'pt'; } })();
const up1 = (src, out) => /^[A-ZÀ-Ú]/.test(src) && out ? out[0].toUpperCase() + out.slice(1) : out;
const mesL = (m, L) => { const i = MES_PT.indexOf(m.toLowerCase()); return i < 0 ? m : up1(m, MES_L[L][i]); };
const abrL = (a, L) => { const i = ABR_PT.indexOf(a.toLowerCase()); return i < 0 ? a : up1(a, ABR_L[L][i]); };
const RX = {
  V: /[−-]?R\$\s?[\d.]+(?:,\d+)?/g,
  MY: new RegExp(`\\b(${MES_PT.join('|')}) de (\\d{4})\\b`, 'gi'),
  MA: new RegExp(`\\b(${ABR_PT.join('|')})/(\\d{2})\\b`, 'gi'),
  M: new RegExp(`\\b(${MES_PT.join('|')})(?![\\wÀ-ú])`, 'gi'),
  A: new RegExp(`(?<=\\b(?:em|de) )(${ABR_PT.join('|')})(?![\\wÀ-ú/])`, 'g'),
  D: /\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g,
  H: /\b\d{1,2}:\d{2}\b/g,
  N: /(?<![A-Za-z\d])[+−-]?\d+(?:[.,]\d+)*(?!(?!x\b)[A-Za-z\d])/g
};
let cardRx = null, cardSig = null;
function i18nCards() {
  let sig = ''; try { sig = Object.values(cards()).map(c => c.nome).sort((a, b) => b.length - a.length).join('\u0001'); } catch {}
  if (sig !== cardSig) { cardSig = sig; TRC.en.clear(); TRC.es.clear(); cardRx = sig ? new RegExp(`(?<![\\wÀ-ú])(?:${sig.split('\u0001').map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\wÀ-ú])`, 'g') : null; }
}
function tplOf(s, L) {
  const v = {C: [], V: [], MY: [], MA: [], M: [], A: [], D: [], H: [], N: []}, put = (k, x) => (v[k].push(x), `{${k}}`);
  if (cardRx) s = s.replace(cardRx, m => put('C', m));
  s = s.replace(RX.V, m => put('V', m))
    .replace(RX.MY, (m, a, y) => put('MY', L === 'en' ? `${mesL(a, L)} ${y}` : `${mesL(a, L)} de ${y}`))
    .replace(RX.MA, (m, a, y) => put('MA', `${abrL(a, L)}/${y}`))
    .replace(RX.M, m => put('M', mesL(m, L)))
    .replace(RX.A, m => put('A', abrL(m, L)))
    .replace(RX.D, m => put('D', m)).replace(RX.H, m => put('H', m)).replace(RX.N, m => put('N', m));
  return {t: s, v};
}
const fillT = (t, v) => { const q = {}; for (const k in v) q[k] = v[k].slice(); return t.replace(/\{(C|V|MY|MA|M|A|D|H|N)\}/g, (m, k) => q[k].length ? q[k].shift() : ''); };
const Q = '“([^”]+)”';
const RULES = [
  [/^Mostrar (.+) no menu$/, 'Show $1 in the menu', 'Mostrar $1 en el menú'],
  [/^Mover (.+)\. Arraste, ou use as setas para cima e para baixo\.$/, 'Move $1. Drag, or use the up and down arrows.', 'Mover $1. Arrastra, o usa las flechas arriba y abajo.'],
  [/^(.+) na posição (\d+) de (\d+)\.$/, '$1 in position $2 of $3.', '$1 en la posición $2 de $3.'],
  [/^Olá, (.+)\. Digite sua senha para continuar\.$/, 'Hi, $1. Enter your password to continue.', 'Hola, $1. Escribe tu contraseña para continuar.'],
  [/^Usuário para entrar: (.+)$/, 'Username to sign in: $1', 'Usuario para entrar: $1'],
  [/^Cor em uso: (.+)\.$/, 'Color in use: $1.', 'Color en uso: $1.'],
  [/^Cor (.+) aplicada\.$/, 'Color $1 applied.', 'Color $1 aplicado.'],
  [/^Cotação de (.+)$/, 'Quote for $1', 'Cotización de $1'],
  [/^Parar de acompanhar (.+)$/, 'Stop watching $1', 'Dejar de seguir $1'],
  [/^Categoria de (.+)$/, 'Category for $1', 'Categoría de $1'],
  [/^Dia de fechamento de (.+)$/, 'Closing day for $1', 'Día de cierre de $1'],
  [/^Dia de vencimento de (.+)$/, 'Due day for $1', 'Día de vencimiento de $1'],
  [/^Faturas do (.+)$/, '$1 bills', 'Facturas de $1'],
  [/^Fatura do (.+)$/, '$1 bill', 'Factura de $1'],
  [new RegExp(`^já está como ${Q}$`), 'already in as “$1”', 'ya está como “$1”'],
  [new RegExp(`^${Q} excluíd[oa]\\.$`), '“$1” deleted.', '“$1” eliminado.'],
  [new RegExp(`^${Q} removid[oa]\\.$`), '“$1” removed.', '“$1” eliminado.'],
  [new RegExp(`^${Q} já existe\\.$`), '“$1” already exists.', '“$1” ya existe.'],
  [new RegExp(`^Categoria ${Q} criada\\.$`), 'Category “$1” created.', 'Categoría “$1” creada.'],
  [new RegExp(`^Categoria ${Q} removida\\.$`), 'Category “$1” removed.', 'Categoría “$1” eliminada.'],
  [new RegExp(`^Meta ${Q} excluída\\.$`), 'Goal “$1” deleted.', 'Meta “$1” eliminada.'],
  [new RegExp(`^Data de ${Q} atualizada\\.$`), 'Date of “$1” updated.', 'Fecha de “$1” actualizada.'],
  [new RegExp(`^${Q} entra todo mês a partir de (.+)\\.$`), '“$1” is added every month starting $2.', '“$1” entra cada mes a partir de $2.'],
  [new RegExp(`^${Q} encerrado a partir de (.+)\\.$`), '“$1” ends starting $2.', '“$1” termina a partir de $2.'],
  [new RegExp(`^${Q} fica fora de (.+)\\.$`), '“$1” is skipped in $2.', '“$1” queda fuera de $2.'],
  [new RegExp(`^${Q} lançada: parcelas (\\d+) a (\\d+), de (R\\$ [\\d.,]+) cada\\.$`), '“$1” added: installments $2 to $3, $4 each.', '“$1” registrada: cuotas $2 a $3, de $4 cada una.'],
  [new RegExp(`^${Q} lançada: (\\d+) parcelas de (R\\$ [\\d.,]+), a partir da fatura de (.+)\\.$`), '“$1” added: $2 installments of $3, starting with the $4 bill.', '“$1” registrada: $2 cuotas de $3, a partir de la factura de $4.'],
  [new RegExp(`^Com (R\\$ [\\d.,]+) guardados em ${Q}, você cobre esse tempo das suas despesas médias de (R\\$ [\\d.,]+) por mês\\.$`), 'With $1 saved in “$2”, you cover this long of your average expenses of $3 a month.', 'Con $1 guardados en “$2”, cubres ese tiempo de tus gastos promedio de $3 por mes.'],
  [/^Limite de (.+) removido\.$/, '$1 limit removed.', 'Límite de $1 eliminado.'],
  [/^Operação de (.+) excluída\.$/, '$1 trade deleted.', 'Operación de $1 eliminada.'],
  [/^Cartões cadastrados: (.+)\.$/, 'Cards added: $1.', 'Tarjetas registradas: $1.'],
  [/^(.+) adicionada\.$/, '$1 added.', '$1 agregada.'],
  [/^(.+) removid[oa]\.$/, '$1 removed.', '$1 eliminado.'],
  [/^(.+) aplicada\.$/, '$1 applied.', '$1 aplicada.'],
  [/^Você tem (\S+) (\S+) = (R\$ [\d.,]+)$/, 'You have $1 $2 = $3', 'Tienes $1 $2 = $3'],
  [/^Você tem (\S+) (\S+)$/, 'You have $1 $2', 'Tienes $1 $2'],
  [/^Desfazer: (.+)$/, 'Undo: $1', 'Deshacer: $1'],
  [/^Desfeito: (.+)$/, 'Undone: $1', 'Deshecho: $1'],
  [/^Voltar até antes de: (.+)$/, 'Go back to before: $1', 'Volver a antes de: $1'],
  [/^Voltou para antes de: (.+)$/, 'Went back to before: $1', 'Volvió a antes de: $1'],
  [/^Personalizar (.+)$/, 'Customize $1', 'Personalizar $1'],
  [/^(.+) \(só ([a-zç]+)\)$/, '$1 (only $2)', '$1 (solo $2)'],
  [/^(.+) \(de ([a-zç]+) em diante\)$/, '$1 (from $2 on)', '$1 (desde $2 en adelante)'],
  [/^Mostrar (.+)$/, 'Show $1', 'Mostrar $1'],
  [/^Importar (.+)$/, 'Import $1', 'Importar $1'],
  [/^Remover (.+)$/, 'Remove $1', 'Quitar $1'],
  [/^Editar (.+)$/, 'Edit $1', 'Editar $1'],
  [/^Excluir (.+)$/, 'Delete $1', 'Eliminar $1'],
  [/^([^:]{3,40}): (.+)$/, '$1: $2', '$1: $2']
];
const TRC = {en: new Map(), es: new Map()};
function trCore(s, L, dep = 0) {
  const c = TRC[L]; if (c.has(s)) return c.get(s);
  let r = null; const d = I18N.get(s); if (d) r = d[L];
  if (r == null) { const T = tplOf(s, L), e = T.t !== s || /\{/.test(T.t) ? I18N.get(T.t) : null; if (e) r = fillT(e[L], T.v); else if (T.t === '{MY}' || T.t === '{MA}' || T.t === '{M}' || T.t === '{A}') r = fillT(T.t, T.v); }
  if (r == null) for (const [re, en, es] of RULES) { const m = s.match(re); if (m) { r = (L === 'en' ? en : es).replace(/\$(\d)/g, (x, k) => m[k] == null ? '' : dep < 3 ? (trCore(m[k], L, dep + 1) ?? m[k]) : m[k]); break; } }
  if (r == null && dep < 3 && s.includes(' · ')) { const p = s.split(' · '), t = p.map(x => trCore(x, L, dep + 1)); if (t.some(x => x != null)) r = t.map((x, i) => x ?? p[i]).join(' · '); }
  if (r == null && dep < 3) { const p = s.split(/(?<=[.!?…])\s+(?=[A-ZÀ-Ú“"])/); if (p.length > 1) { const t = p.map(x => trCore(x, L, dep + 1)); if (t.some(x => x != null)) r = t.map((x, i) => x ?? p[i]).join(' '); } }
  if (c.size > 6000) c.clear(); c.set(s, r); return r;
}
function tr(s, L = LANG) {
  if (L === 'pt' || !s) return s;
  if (s.includes('\n') && s.trim().includes('\n')) return s.split('\n').map(x => tr(x, L)).join('\n');
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), core = m[2].replace(/\s+/g, ' ');
  if (!/[A-Za-zÀ-ú]{2}/.test(core) && !I18N.has(core)) return s;
  const o = trCore(core, L); return o == null ? s : m[1] + o + m[3];
}
const TXO = new WeakMap(), ATO = new WeakMap(), TRA = ['placeholder', 'aria-label', 'title', 'data-l'];
const TSKIP = 'script,style,textarea,[translate="no"],#aucod';
function trText(n) {
  const p = n.parentElement; if (!p || p.closest(TSKIP)) return;
  const o = TXO.get(n), cur = n.data, pt = o && cur === o[1] ? o[0] : cur, out = tr(pt);
  if (out !== cur) n.data = out;
  if (o || out !== pt) TXO.set(n, [pt, out]);
}
function trAttr(el, a) {
  const cur = el.getAttribute(a); if (cur == null || el.closest(TSKIP)) return;
  let m = ATO.get(el); const o = m && m[a], pt = o && cur === o[1] ? o[0] : cur, out = tr(pt);
  if (out !== cur) el.setAttribute(a, out);
  if (o || out !== pt) { if (!m) ATO.set(el, m = {}); m[a] = [pt, out]; }
}
let trOn = false;
function trTree(r) {
  if (!r) return;
  if (r.nodeType === 3) return trText(r);
  if (r.nodeType !== 1) return;
  const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) trText(n);
  for (const a of TRA) { if (r.hasAttribute(a)) trAttr(r, a); for (const e of r.querySelectorAll(`[${a}]`)) trAttr(e, a); }
}
const trMO = new MutationObserver(rs => {
  if (!trOn) return; i18nCards();
  for (const r of rs) { if (r.type === 'childList') for (const n of r.addedNodes) trTree(n); else if (r.type === 'characterData') trText(r.target); else trAttr(r.target, r.attributeName); }
});
trMO.observe(document.documentElement, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TRA});
function setLang(l) {
  l = l === 'en' || l === 'es' ? l : 'pt';
  for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === l);
  if (l === LANG && (trOn || l === 'pt')) return;
  LANG = l; try { localStorage.setItem('cf.lang', l); } catch {}
  document.documentElement.lang = l === 'pt' ? 'pt-BR' : l;
  i18nCards(); trTree(document.documentElement); trOn = l !== 'pt';
}
setLang(LANG);

/* ---------- configurações ---------- */
function rConfig() {
  for (const t of ['r', 'd']) {
    const el = $(t === 'r' ? '#clr' : '#cld'), def = t === 'r' ? CATR : CATD, cu = custom(t), extra = cats(t).filter(c => !def.includes(c) && !cu.includes(c));
    if (!busy(el.parentNode)) el.innerHTML = def.map(c => `<span class="d">${esc(c)}</span>`).join('') + cu.map(c => `<span>${esc(c)}<button type="button" data-rmc="${esc(c)}" data-t="${t}" aria-label="Remover ${esc(c)}">${ico('x')}</button></span>`).join('') + extra.map(c => `<span class="d" title="Usada em lançamentos">${esc(c)}</span>`).join('');
  }
  rConfigMais();
}
function setMode(m) { const r = document.documentElement; if (m === 'light' || m === 'dark') r.dataset.mode = m; else delete r.dataset.mode; store('mode', m); for (const b of $$('[data-mb]')) b.setAttribute('aria-pressed', b.dataset.mb === m); swmSync(); }
function setMin(on) { const h = document.documentElement, b = $('#col'); h.classList.toggle('min', on); if (!on) h.classList.remove('peek'); store('side', on ? '1' : '0'); b.querySelector('use').setAttribute('href', on ? '#i-panel-left-open' : '#i-panel-left-close'); b.setAttribute('aria-label', on ? 'Expandir menu' : 'Recolher menu'); b.title = on ? 'Expandir menu' : 'Recolher menu'; }
const drawer = on => { document.documentElement.classList.toggle('open', on); $('#menu').setAttribute('aria-expanded', on); };

/* ---------- eventos ---------- */
const NOVOFN = {receitas: () => dLanc(null, 'r'), despesas: () => dLanc(null, 'd'), fixos: () => dFixo(null, 'a'), parcelas: () => dLanc(null, 'd', {parc: 1}), cartoes: () => dLanc(null, 'd', {cartao: 1}), orcamento: () => dOrc(), metas: () => dMeta(), investimentos: () => dOp(null, {tipo: 'c'})};
$('#novo').onclick = () => (NOVOFN[view()] || (() => dLanc(null, 'd')))();
$('#prev').onclick = () => { S.mes--; draw(); };
$('#next').onclick = () => { S.mes++; draw(); };
let peekHold = false;
$('#col').onclick = () => { const h = document.documentElement, ir = !h.classList.contains('min'); h.classList.remove('peek'); peekHold = ir; setMin(ir); };
/* menu recolhido: abre sozinho ao passar o mouse sobre os ícones (ou na borda esquerda, quando está escondido) */
const peekOk = () => document.documentElement.classList.contains('min') && matchMedia('(min-width:900px)').matches && !document.documentElement.classList.contains('lk');
let peekT = 0;
const peek = (on, ms = 0) => { clearTimeout(peekT); if (on && peekHold) return; peekT = setTimeout(() => { const h = document.documentElement; if (on && peekOk() && !peekHold) h.classList.add('peek'); else if (!on) h.classList.remove('peek'); }, ms); };
const hoverOk = matchMedia('(hover:hover)');
for (const el of [$('#side'), $('#edge'), $('#menu')]) { el.addEventListener('mouseenter', () => { if (hoverOk.matches) peek(true, 60); }); el.addEventListener('mouseleave', e => { if (!$('#side').contains(e.relatedTarget)) { peekHold = false; peek(false, 260); } }); }
$('#side').addEventListener('focusin', () => peek(true)); $('#side').addEventListener('focusout', e => { if (!$('#side').contains(e.relatedTarget)) peek(false, 120); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.documentElement.classList.contains('peek')) { peek(false); const m = $('#menu'); if (getComputedStyle(m).display !== 'none') m.focus(); else $('#col').focus(); } });
$('#nav').addEventListener('click', e => { if (e.target.closest('a.nv') && document.documentElement.classList.contains('peek')) { peek(false); document.activeElement && document.activeElement.blur && document.activeElement.blur(); } });
$('#cffoto').onclick = pedirFoto; $('#cffx').onclick = tirarFoto;
$('#menu').onclick = () => { if (matchMedia('(min-width:900px)').matches) { const h = document.documentElement; peekHold = false; peek(true); if (!h.classList.contains('peek')) { const a = $('#nav a.nv'); if (a) setTimeout(() => a.focus(), 30); } } else drawer(true); }; $('#fech').onclick = () => drawer(false); $('#scrim').onclick = () => drawer(false);
addEventListener('keydown', e => { if (e.key === 'Escape') drawer(false); });
for (const b of $$('[data-mb]')) b.onclick = () => setMode(b.dataset.mb);
$('#swm').onclick = () => setMode(darkNow() ? 'light' : 'dark');
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', swmSync);
$('#olho').onclick = () => saveUI({priv: ui().priv ? 0 : 1});
/* largura do menu: arrastar a borda ou usar as setas do teclado */
{
  const rz = $('#rz'), h = document.documentElement, setW = w => { w = Math.round(Math.min(360, Math.max(200, w)) / 4) * 4; h.style.setProperty('--swo', w + 'px'); rz.setAttribute('aria-valuenow', w); return w; };
  let drag = null;
  rz.addEventListener('pointerdown', e => { if (h.classList.contains('min')) return; e.preventDefault(); rz.setPointerCapture(e.pointerId); drag = {w: $('#side').getBoundingClientRect().width}; h.classList.add('rzing'); });
  rz.addEventListener('pointermove', e => { if (!drag) return; drag.x = e.clientX; drag.cur = e.clientX < 140 ? null : setW(e.clientX); });
  const fim = () => { if (!drag) return; const d = drag; drag = null; h.classList.remove('rzing'); if (d.x != null && d.x < 140) { setW(ui().swo); setMin(true); return; } if (d.cur) saveUI({swo: d.cur}); };
  rz.addEventListener('pointerup', fim); rz.addEventListener('pointercancel', fim);
  rz.addEventListener('keydown', e => { const k = {ArrowLeft: -8, ArrowRight: 8}[e.key]; if (!k) return; e.preventDefault(); const w = setW(ui().swo + k); saveUI({swo: w}); });
}
$('#cfed').onclick = dDados; $('#cfpw').onclick = dSenha; $('#cfrc').onclick = dCodigo; $('#cflk').onclick = bloquear; $('#cfout').onclick = sairConta;
$('#cfbl').onchange = e => saveUI({bl: +e.target.value});
$('#cfpriv').onchange = e => saveUI({priv: e.target.checked ? 1 : 0});
$('#cford').addEventListener('change', e => { const c = e.target.closest('input[data-k="vis"]'); if (!c) return; const v = c.closest('li').dataset.v, oc = ui().ocu.filter(x => x !== v); if (!c.checked) oc.push(v); saveUI({ocu: oc}); });
$('#cfnav').onclick = e => { const b = e.target.closest('button[data-sec]'); if (!b) return; S.cfs = b.dataset.sec; store('cfs', S.cfs); rConfigSec(); if (matchMedia('(max-width:899px)').matches) b.scrollIntoView({inline: 'center', block: 'nearest'}); };
$('#cftour').onchange = e => saveUI({tour: e.target.checked ? 1 : 0});
$('#cftr').onclick = () => { tried.clear(); saveUI({vistos: {}, tour: 1}); toast('Os tutoriais vão aparecer de novo na primeira visita a cada página.'); };
$('#cfwz').onclick = () => dWizard(true);
$('#cfnc').onclick = () => dCard();
$('#cfcards').onclick = async e => {
  const li = e.target.closest('li[data-k]'); if (!li) return; const k = li.dataset.k;
  if (e.target.closest('[data-ce]')) return dCard(k);
  if (e.target.closest('[data-cl]')) return pedirLogo(k);
  if (e.target.closest('[data-clx]')) { const c = cards()[k], antes = c.logo; try { await saveCards({[k]: {...c, logo: null}}); toast(`Logo do ${c.nome} removido.`, () => saveCards({[k]: {...cards()[k], logo: antes}})); } catch (x) { toast(failMsg(x)); } return; }
  if (e.target.closest('[data-cx]')) { const c = {...cards()[k]}, usado = ents().some(x => x.pg === k) || recs().some(r => r.pg === k); try { await saveCards({[k]: null}); toast(`${c.nome} removido.${usado ? ' As compras dele passam a contar como conta.' : ''}`, () => saveCards({[k]: c})); } catch (x) { toast(failMsg(x)); } }
};
$('#cards').addEventListener('input', e => { const q = e.target.closest('[data-fq]'); if (!q) return; const k = q.closest('article[data-k]').dataset.k; S.cq[k] = q.value; S.cpg[k] = 0; fatRefresh(k); });
for (const b of $$('[data-lang]')) b.onclick = () => { setLang(b.dataset.lang); if (AU.st === 'ok' && S.ready.has('cfg')) saveUI({lang: b.dataset.lang}); };
$('#pers').onclick = () => dLayout(view());
$('#cflay').onclick = e => { const b = e.target.closest('[data-lay]'); if (b) dLayout(b.dataset.lay); };
for (const b of $$('[data-lg]')) b.onclick = () => { const [k, v] = b.dataset.lg.split(':'); saveUI({[k]: v}); };
$('#cftela').onchange = e => { saveUI({tela: e.target.value}); toast(e.target.value === 'a' ? 'O layout segue o tamanho da janela.' : 'Tamanho de tela fixado.'); };
document.addEventListener('click', e => { const b = e.target.closest('[data-hu]'); if (b) histUndo(+b.dataset.hu); });
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'z' && !e.target.closest('input,textarea,select,[contenteditable]') && !dlg.open && HIST.length && AU.st === 'ok') { e.preventDefault(); histUndo(1); } });
new ResizeObserver(() => { if (!$('#cartoes').hidden) rCartChart(); }).observe($('#cgw'));
new ResizeObserver(() => { if (!$('#parcelas').hidden) draw(); }).observe($('#p12w'));
$('#impfat').onclick = () => dImpArq({pg: Object.keys(cards())[0]});
$('#impdes').onclick = () => dImpArq({pg: 'conta'});
$('#ajuda').onclick = () => tourStart(view(), false);
$('#cfnr').onclick = () => { saveUI({ord: DEFORD, ocu: [], swo: 252, rh: 0, ini: 'inicio'}); toast('Menu de volta ao padrão.'); };
$('#cfsw').oninput = e => { document.documentElement.style.setProperty('--swo', e.target.value + 'px'); $('#cfswv').textContent = e.target.value + ' px'; };
$('#cfsw').onchange = e => saveUI({swo: +e.target.value});
$('#cfrh').onchange = e => saveUI({rh: +e.target.value});
$('#cfini').onchange = e => saveUI({ini: e.target.value});
$('#cfpal').addEventListener('click', e => { const b = e.target.closest('button[data-p]'); if (!b) return; S.palSel = b.dataset.p; rConfigMais(); const n = $(`#cfpal button[data-p="${S.palSel}"]`); if (n) n.focus(); });
$('#cfpal').addEventListener('keydown', e => { const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key]; if (!d) return; e.preventDefault(); const ks = PALS.map(p => p[0]), i = ks.indexOf(S.palSel || ui().cor); S.palSel = ks[(i + d + ks.length) % ks.length]; rConfigMais(); $(`#cfpal button[data-p="${S.palSel}"]`).focus(); });
$('#cfapl').onclick = () => { const c = S.palSel; if (!c) return; S.palSel = null; saveUI({cor: c}); toast(`Cor ${PALS.find(p => p[0] === c)[1].toLowerCase()} aplicada.`); };
$('#cfdes').onclick = () => { S.palSel = null; rConfigMais(); };
addEventListener('hashchange', () => { drawer(false); draw(); if (!S.goCard) scrollTo(0, 0); });
document.addEventListener('focusout', e => { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) setTimeout(draw, 0); });
const roChart = new ResizeObserver(() => drawChart()); roChart.observe($('#chw'));
$('#impok').onclick = dImport;
$('#fatok').onclick = dFatura;
$('#fatno').onclick = async () => { const F = fatPend(); if (F) try { await merge(R.cfg(), {fat: {[F.id]: 'nao'}}); } catch (x) { toast(failMsg(x)); } };
$('#impno').onclick = async () => { try { await merge(R.cfg(), {onb: true, imp: 'nao'}); } catch (x) { toast(failMsg(x)); } };
$('#startok').onclick = () => dWizard(false);

const rowAct = e => {
  const b = e.target.closest('button'), tr = e.target.closest('tr[data-id]'); if (!b || !tr) return;
  const id = tr.dataset.id;
  if (id.includes('@')) { const [rid, m] = id.split('@'); if (!S.rec[rid]) return; const r = {...S.rec[rid], id: rid}; return b.hasAttribute('data-ed') ? dFixo(r, null, mi(m)) : skipMonth(r, m); }
  const x = ents().find(y => y.id === id); if (x) return b.hasAttribute('data-ed') ? dLanc(x) : rmEntry(x);
};
$('#rtab').onclick = rowAct;
$('#dtab').onclick = e => {
  const s = e.target.closest('button[data-s]');
  if (s) { const k = s.dataset.s, [k0, d0] = S.ds.split(':'); S.ds = k + ':' + (k === k0 ? -d0 : DSD[k]); store('ds', S.ds); rDespesas(); const nb = $(`#dtab button[data-s="${k}"]`); if (nb) nb.focus(); return; }
  const fc = e.target.closest('tr.fc'); if (fc) return goCard(fc.dataset.card);
  rowAct(e);
};
$('#pcards').onclick = e => {
  const s = e.target.closest('button[data-s]');
  if (s) { const k = s.dataset.s, [k0, d0] = S.ps.split(':'); S.ps = k + ':' + (k === k0 ? -d0 : PSD[k]); store('ps', S.ps); rParcelas(); const nb = $(`#pcards button[data-s="${k}"]`); if (nb) nb.focus(); return; }
  const np = e.target.closest('button[data-np]'); if (np) return dLanc(null, 'd', {parc: 1, pg: np.dataset.np});
  const dt = e.target.closest('button[data-dt]');
  if (dt) { const tr = dt.closest('tr[data-id]'), x = tr && ents().find(y => y.id === tr.dataset.id); if (x) dData(x); return; }
  rowAct(e);
};
$('#psort').onchange = e => { S.ps = e.target.value; store('ps', S.ps); rParcelas(); };
$('#pcc').onclick = e => { const b = e.target.closest('button[data-c]'); if (b) { S.pc = b.dataset.c; rParcelas(); } };
$('#rq').oninput = e => { S.rq = e.target.value; rReceitas(); };
$('#dq').oninput = e => { S.dq = e.target.value; rDespesas(); };
$('#dsort').onchange = e => { S.ds = e.target.value; store('ds', S.ds); rDespesas(); };
const goCard = k => { S.cv = {...(S.cv || {}), [k]: 0}; S.goCard = k; if (location.hash === '#cartoes') draw(); else location.hash = '#cartoes'; };
const showCard = () => { const g = S.goCard; S.goCard = null; const a = g && $(`#cards article[data-k="${g}"]`); if (!a) return false; a.scrollIntoView({block: 'start'}); a.classList.add('hl'); setTimeout(() => a.classList.remove('hl'), 1800); const h = a.querySelector('h3'); if (h) { h.tabIndex = -1; h.focus({preventScroll: true}); } return true; };
$('#pchips').onclick = e => { const b = e.target.closest('button'); if (b) { S.pf = b.dataset.f; rParcelas(); } };
for (const id of ['#fc']) $(id).onclick = e => { const b = e.target.closest('button'), tr = e.target.closest('tr[data-rid]'); if (!b || !tr || !S.rec[tr.dataset.rid]) return; const r = {...S.rec[tr.dataset.rid], id: tr.dataset.rid}; return b.hasAttribute('data-fed') ? dFixo(r) : endRec(r); };
for (const b of $$('[data-nf]')) b.onclick = () => dFixo(null, b.dataset.nf);
$('#ncard').onclick = () => dCard();
$('#cards').addEventListener('toggle', e => { const a = e.target.closest && e.target.closest('article[data-k]'); if (a && e.target.tagName === 'DETAILS') { if (e.target.open) S.open.add(a.dataset.k); else S.open.delete(a.dataset.k); } }, true);
$('#cards').onclick = async e => {
  const b = e.target.closest('button'), art = e.target.closest('article[data-k]'); if (!b || !art) return;
  if (b.hasAttribute('data-ed') || b.hasAttribute('data-rm')) return rowAct(e);
  const k = art.dataset.k, er = art.querySelector('[data-err]');
  if (b.hasAttribute('data-fv')) { S.cfv[k] = b.dataset.fv; S.cpg[k] = 0; rCartoes(); const nb = $(`#cards article[data-k="${k}"] ${b.dataset.fv === 'all' ? '[data-fq]' : '[data-fv="res"]'}`); if (nb) nb.focus({preventScroll: true}); return; }
  if (b.hasAttribute('data-fp')) { S.cpg[k] = +b.dataset.fp; fatRefresh(k); const nb = $(`#cards article[data-k="${k}"] .pgn[aria-current="true"]`); if (nb) nb.focus({preventScroll: true}); const t = $(`#cards article[data-k="${k}"] .fl`); if (t && t.getBoundingClientRect().top < 70) t.scrollIntoView({block: 'start'}); return; }
  if (b.hasAttribute('data-fm')) { S.cv = S.cv || {}; S.cv[k] = Math.max(0, Math.min(11, +b.dataset.fm)); b.focus({preventScroll: true}); rCartoes(); return; }
  if (b.hasAttribute('data-paga')) { const key = k + ':' + ms(+art.dataset.i || S.mes), v = !(S.pagas && S.pagas[key]); try { await merge(R.pagas(), {[key]: v}); toast(v ? 'Fatura marcada como paga.' : 'Fatura desmarcada.'); } catch (x) { toast(failMsg(x)); } }
  else if (b.hasAttribute('data-save')) {
    const g = s => art.querySelector(`[data-c="${s}"]`).value.trim(), nome = g('nome'), fecha = +g('fecha'), vence = +g('vence'), lim = g('limite') ? num(g('limite')) : 0;
    if (!nome) { er.textContent = 'Dê um nome ao cartão.'; return; }
    if (![fecha, vence].every(d => Number.isInteger(d) && d >= 1 && d <= 31)) { er.textContent = 'Os dias precisam ficar entre 1 e 31.'; return; }
    if (!(lim >= 0)) { er.textContent = 'Confira o valor do limite.'; return; }
    try { await saveCards({[k]: {...cards()[k], nome, fecha, vence, limite: r2(lim)}}); er.textContent = ''; S.open.delete(k); if (document.activeElement) document.activeElement.blur(); toast('Cartão atualizado.'); draw(); } catch (x) { er.textContent = failMsg(x); }
  }
  else if (b.hasAttribute('data-del')) { const c = {...cards()[k]}, usado = ents().some(x => x.pg === k) || recs().some(r => r.pg === k); try { await saveCards({[k]: null}); toast(`${c.nome} removido.${usado ? ' As compras dele passam a contar como conta.' : ''}`, () => saveCards({[k]: c})); } catch (x) { toast(failMsg(x)); } }
};
$('#orc').onclick = async e => {
  const b = e.target.closest('button'), r = e.target.closest('[data-c]'); if (!b || !r) return;
  const c = r.dataset.c, o = orcs()[c];
  if (b.dataset.def) return dOrc(c, null, +b.dataset.def);
  if (!o) return;
  if (b.hasAttribute('data-ed')) return dOrc(c, o);
  try { await merge(R.cfg(), {orc: {[o.k]: null}}); toast(`Limite de ${c} removido.`, () => merge(R.cfg(), {orc: {[o.k]: {c, v: o.v}}})); } catch (x) { toast(failMsg(x)); }
};
$('#metasl').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.hasAttribute('data-newmeta')) return dMeta();
  const el = e.target.closest('[data-id]'); if (!el || !S.metas[el.dataset.id]) return;
  const id = el.dataset.id, m = S.metas[id], ref = R.col('metas').doc(id);
  if (b.hasAttribute('data-ap')) return dAporte(id, m);
  if (b.hasAttribute('data-ed')) return dMeta(id, m);
  try {
    if (b.hasAttribute('data-rm')) { await del(ref); toast(`Meta “${m.nome}” excluída.`, () => put(ref, m)); }
    else if (b.dataset.aprm) { const aid = b.dataset.aprm, a = m.ap[aid]; await merge(ref, {ap: {[aid]: null}}); toast('Movimento removido.', () => merge(ref, {ap: {[aid]: a}})); }
  } catch (x) { toast(failMsg(x)); }
};
$('#ins').onclick = e => { const b = e.target.closest('button[data-mkres]'); if (b) dMeta(null, null, {nome: 'Reserva de emergência', alvo: +b.dataset.mkres}); };
$('#ptab').onclick = e => { const b = e.target.closest('button[data-px]'), tr = e.target.closest('tr[data-at]'); if (b && tr) dPreco(tr.dataset.at); };
$('#pltab').onclick = e => {
  const b = e.target.closest('button'), tr = e.target.closest('tr[data-id]'); if (!b || !tr || !S.ops[tr.dataset.id]) return;
  const o = {...S.ops[tr.dataset.id], id: tr.dataset.id};
  if (b.hasAttribute('data-ok')) return dOp(o, {st: 'ok', tipo: 'c', d: hoje(), confirm: true});
  if (b.hasAttribute('data-ed')) return dOp(o);
  rmOp(o);
};
$('#otab').onclick = e => { const b = e.target.closest('button'), tr = e.target.closest('tr[data-id]'); if (!b || !tr || !S.ops[tr.dataset.id]) return; const o = {...S.ops[tr.dataset.id], id: tr.dataset.id}; return b.hasAttribute('data-ed') ? dOp(o) : rmOp(o); };
$('#ncompra').onclick = () => dOp(null, {tipo: 'c'}); $('#nvenda').onclick = () => dOp(null, {tipo: 'v'}); $('#nplan').onclick = () => dOp(null, {st: 'plan'});
$('#lon').onclick = liveEnable; $('#wq').onclick = () => mktQuotes(false);
$('#bpn').onclick = e => { const b = e.target.closest('[data-bp]'); if (!b) return; if (b.dataset.bp === 'token') dBrapiToken(); else mktQuotes(false); };
$('#acf').onsubmit = async e => {
  e.preventDefault(); const i = e.target.querySelector('input'), t = i.value.trim().toUpperCase().replace(/\s+/g, ''), er = $('#acerr'); er.textContent = '';
  if (!/^[A-Z]{4}\d{1,2}$/.test(t)) { er.textContent = 'Use o código da B3, como PETR4, VALE3 ou KNRI11.'; return; }
  const W = acomp(); if (W.includes(t)) { er.textContent = `${t} já está na lista.`; return; }
  try { await merge(R.cfg(), {acomp: [...W, t]}); i.value = ''; toast(`${t} adicionada. Toque em Atualizar para buscar a cotação.`); } catch (x) { er.textContent = failMsg(x); }
};
$('#acl').onclick = async e => { const b = e.target.closest('[data-rmw]'); if (!b) return; const t = b.closest('li').dataset.t, W = acomp(); try { await merge(R.cfg(), {acomp: W.filter(x => x !== t)}); toast(`${t} removida.`, () => merge(R.cfg(), {acomp: W})); } catch (x) { toast(failMsg(x)); } }; $('#wstop').onclick = () => { if (S.wctl) S.wctl.abort(); };
for (const f of $$('.addc:not(.addw)')) f.onsubmit = async ev => {
  ev.preventDefault(); const t = f.dataset.t, inp = f.querySelector('input'), n = inp.value.replace(/\s+/g, ' ').trim();
  if (!n) return; if (cats(t).some(c => c.toLowerCase() === n.toLowerCase())) { toast(`“${n}” já existe.`); return; }
  try { await merge(R.cfg(), {cats: {[t]: [...custom(t), n]}}); inp.value = ''; inp.blur(); toast(`Categoria “${n}” criada.`); } catch (x) { toast(failMsg(x)); }
};
for (const id of ['#clr', '#cld']) $(id).onclick = async e => { const b = e.target.closest('button[data-rmc]'); if (!b) return; const t = b.dataset.t, c = b.dataset.rmc, prev = custom(t); try { await merge(R.cfg(), {cats: {[t]: prev.filter(x => x !== c)}}); toast(`Categoria “${c}” removida. Os lançamentos com ela não mudam.`, () => merge(R.cfg(), {cats: {[t]: prev}})); } catch (x) { toast(failMsg(x)); } };
$('#csv').onclick = async () => {
  const C = cards(), q = s => { s = String(s ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const rows = [['Data', 'Tipo', 'Descrição', 'Categoria', 'Pagamento', 'Parcelas', 'Valor (R$)'], ...logOf(S.mes).map(e => [dmy(e.d) + '/' + e.d.slice(0, 4), e.t === 'r' ? 'Receita' : 'Despesa', e.desc, e.cat, e.t === 'd' && C[e.pg] ? 'Cartão ' + C[e.pg].nome : 'Conta', e.n > 1 ? e.n : '', (e.t === 'r' ? '' : '-') + r2(e.v).toFixed(2).replace('.', ',')])];
  const csv = rows.map(r => r.map(q).join(';')).join('\n');
  try { await navigator.clipboard.writeText(csv); toast(`Lançamentos de ${MES[S.mes % 12]} copiados. Cole no Excel ou no Google Planilhas.`); }
  catch { dlg.innerHTML = `<form method="dialog"><h2 style="margin:0 0 10px">Copie a planilha</h2><textarea readonly rows="10" style="font-size:calc(14px*var(--fz))" aria-label="Planilha em texto">${esc(csv)}</textarea><div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn pri">Fechar</button></div></form>`; openDlg(); dlg.querySelector('textarea').select(); }
};

/* ---------- cópia de segurança (versão em arquivo) ---------- */
const bkLast = () => { const t = load('bk'); $('#bkl').textContent = t ? `Última cópia baixada em ${new Date(+t).toLocaleDateString('pt-BR')}.` : 'Você ainda não baixou nenhuma cópia de segurança.'; };
/* versão do Claude: junta os dados da conta aberta num arquivo .json, no formato que o site (servidor) restaura */
let DL = null;
async function copiaClaude() {
  if (!db || !uid || AU.st !== 'ok') { toast('Entre na sua conta antes de baixar a cópia.'); return; }
  const b = $('#bkd'), n = {lanc: 0, rec: 0, ops: 0, metas: 0}, dados = {};
  b.disabled = true;
  try {
    for (const [k, r] of [['cfg', R.cfg()], ['cot', R.cot()], ['pagas', R.pagas()]]) { const s = await r.get(); if (s.exists) dados[k] = s.data(); }
    for (const c of Object.keys(n)) { const qs = await R.col(c).get(); for (const d of qs.docs) if (d.exists) { dados[`lists/${c}/${d.id}`] = d.data(); n[c]++; } }
  } catch (x) { b.disabled = false; toast(failMsg(x)); return; }
  b.disabled = false;
  const txt = JSON.stringify({app: 'controle-financeiro', versao: 1, criado: new Date().toISOString(), dados}, null, 1), nome = `controle-financeiro-copia-${hoje()}.json`;
  const resumo = `${n.lanc} meses de lançamentos, ${n.rec} receitas e despesas fixas, ${n.ops} operações de investimento e ${n.metas} metas`;
  if (DL) {
    try { await DL.save({filename: nome, data: txt}); store('bk', String(Date.now())); bkLast(); toast(`Cópia baixada: ${resumo}.`); return; }
    catch (e) { const c = e && e.code; if (c === 'declined') { toast('A cópia não foi salva.'); return; } if (c === 'rate_limited') { toast('Já há uma confirmação aberta. Responda a ela e tente de novo.'); return; } }
  }
  /* sem download nesta tela: mostra o conteúdo para copiar e salvar num arquivo .json */
  dlg.innerHTML = `<form method="dialog"><h2 style="margin:0 0 6px">Copie a cópia dos dados</h2><p class="mut" style="margin:0 0 10px">Este aparelho não deixou baixar o arquivo. Copie o texto, cole no Bloco de Notas e salve como <b>${esc(nome)}</b>. Tem ${esc(resumo)}.</p><textarea readonly rows="10" style="font-size:calc(13px*var(--fz))" aria-label="Cópia dos dados em texto">${esc(txt)}</textarea><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button type="button" class="btn" id="cpcop">Copiar</button><button class="btn pri">Fechar</button></div></form>`;
  openDlg(); const ta = dlg.querySelector('textarea'); ta.select();
  $('#cpcop').onclick = async () => { try { await navigator.clipboard.writeText(txt); toast('Copiado.'); } catch { ta.select(); toast('Selecionei o texto. Use Ctrl+C para copiar.'); } };
}
$('#bkd').onclick = async () => {
  const L = window.__SRV || window.__LOCAL; if (!L) return copiaClaude();
  let j; try { j = await L.exportar(); } catch (x) { toast(failMsg(x)); return; }
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(j, null, 1)], {type: 'application/json'}));
  a.href = u; a.download = `controle-financeiro-copia-${hoje()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  store('bk', String(Date.now())); bkLast(); toast('Cópia de segurança baixada. Guarde o arquivo num lugar seguro.');
};
$('#bkf').onchange = async e => {
  const f = e.target.files && e.target.files[0]; e.target.value = ''; const L = window.__SRV || window.__LOCAL; if (!f || !L) return;
  let j; try { j = JSON.parse(await f.text()); } catch { toast('Não consegui ler esse arquivo. Escolha a cópia .json baixada por este controle.'); return; }
  const n = j && j.dados ? Object.keys(j.dados).length : 0, quando = j && j.criado ? new Date(j.criado).toLocaleDateString('pt-BR') : '';
  form({title: 'Restaurar cópia de segurança', note: `Os dados atuais ${window.__SRV ? 'da sua conta' : 'deste navegador'} serão trocados pelos da cópia${quando ? ' de ' + quando : ''}. Se quiser guardar o que está aqui agora, baixe uma cópia antes.`, fields: [], save: 'Restaurar', onSave: async () => { await L.importar(j); toast(n ? 'Cópia restaurada.' : 'Cópia restaurada. Ela estava vazia.'); }});
};

/* ---------- início ---------- */
async function init() {
  setMode(load('mode') || 'auto'); setMin(document.documentElement.classList.contains('min')); swmSync(); draw();
  const PV = window.__PREVIEW, LO = !window.claude && window.__LOCAL, SV = window.__SRV;
  if (SV) {
    db = SV.db; uid = 'me'; mcp = SV.mcp;
    const s = savedSchema(); if (s !== undefined) liveWatch(cgInput(s)); else S.lv = 'idle';
    $('#dtxt').textContent = 'Seus lançamentos ficam guardados no servidor, criptografados e separados por conta. Ninguém mais vê os seus dados.';
    $('#bkd').hidden = $('#bkr').hidden = false;
    $('#cfrc').lastChild.textContent = 'Segurança da conta';
    AU.st = 'carregando'; authDraw();
    let c = null;
    try { c = await SV.iniciar(); } catch (e) { AU.st = 'erro'; authDraw(); return; }
    AU.doc = {contas: {[c.id]: c}}; await entrou(c);
    return;
  }
  if (LO) {
    db = LO.db; uid = 'local'; mcp = LO.mcp;
    const s = savedSchema(); if (s !== undefined) liveWatch(cgInput(s)); else S.lv = 'idle';
    $('#dtxt').textContent = 'Seus lançamentos ficam salvos neste navegador, neste computador. Se você limpar os dados do navegador, usar outro navegador ou trocar de computador, eles não aparecem. Baixe uma cópia de segurança de vez em quando e guarde num lugar seguro.';
    $('#bkd').hidden = $('#bkr').hidden = $('#bkl').hidden = false; bkLast();
    authStart(); return;
  }
  if (PV) { AU.st = 'ok'; lockUI(false); db = PV.db; uid = 'previa'; S.note = PV.note; S.lv = 'off'; $('#aviso').classList.add('pv'); aviso(''); sub(); draw(); return; }
  const C = window.claude;
  if (!C || !C.use) { AU.st = 'semdb'; AU.msg = 'Abra esta página no Claude, com sua conta, para usar o controle financeiro.'; authDraw(); S.lv = 'off'; draw(); return; }
  $('#bkd').hidden = $('#bkl').hidden = false; bkLast(); C.use('downloads').then(d => { DL = d; }, () => {});
  C.use('mcp').then(m => { mcp = m; if (!m) S.lv = 'off'; else { const s = savedSchema(); if (s !== undefined) liveWatch(cgInput(s)); else S.lv = 'idle'; } draw(); }, () => { S.lv = 'off'; draw(); });
  C.use('sample').then(async s => { smp = s; const l = s ? await s.limits().catch(() => null) : null; S.web = !!(l && l.webSearch); draw(); }, () => {});
  const [d, u] = await Promise.all([C.use('db'), C.use('user')]).catch(() => [null, null]);
  db = d; uid = u ? await u.id().catch(() => null) : null;
  if (!db || !uid) { db = null; AU.st = 'semdb'; AU.msg = 'Entre na sua conta do Claude para usar o controle financeiro.'; authDraw(); draw(); return; }
  const w = u.can ? await u.can('data.write').catch(() => null) : null;
  if (w === false) { S.ro = true; S.note = 'Você está vendo esta página sem permissão para salvar dados.'; aviso(''); }
  authStart();
}
/* ---------- menu de três pontinhos ---------- */
let kbOpen = null;
function kbClose(foco) {
  if (!kbOpen) return; const {btn, menu} = kbOpen; kbOpen = null;
  menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); const row = btn.closest('tr,li,.r,.meta'); if (row) row.classList.remove('kbon');
  if (foco && btn.isConnected) btn.focus();
}
function kbPos() {
  if (!kbOpen) return; const {btn, menu} = kbOpen;
  if (!btn.isConnected) return kbClose();
  const r = btn.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight;
  if (r.bottom < 0 || r.top > innerHeight) return kbClose();
  let left = Math.max(8, Math.min(r.right - mw, innerWidth - mw - 8)), top = r.bottom + 6;
  if (top + mh > innerHeight - 8) top = Math.max(8, r.top - mh - 6);
  menu.style.left = left + 'px'; menu.style.top = top + 'px';
}
function kbShow(btn, foco) {
  kbClose(); if (btn.id === 'desf') histMenu(); const menu = btn.hasAttribute('aria-controls') ? document.getElementById(btn.getAttribute('aria-controls')) : btn.nextElementSibling; if (!menu) return;
  menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); const row = btn.closest('tr,li,.r,.meta'); if (row) row.classList.add('kbon');
  kbOpen = {btn, menu}; kbPos();
  if (foco) { const it = menu.querySelector('[role=menuitem]'); if (it) it.focus(); }
}
document.addEventListener('click', e => {
  const t = e.target.closest('.kbb,[data-kb]');
  if (t) { e.stopPropagation(); e.preventDefault(); if (kbOpen && kbOpen.btn === t) kbClose(); else kbShow(t, e.detail === 0); return; }
  if (kbOpen && !e.target.closest('.kbm')) kbClose();
}, true);
document.addEventListener('click', e => { if (e.target.closest('.kbi')) setTimeout(() => kbClose(), 0); });
document.addEventListener('keydown', e => {
  const t = e.target.closest && e.target.closest('.kbb,[data-kb]');
  if (t && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); kbShow(t, true); return; }
  if (!kbOpen) return;
  const its = [...kbOpen.menu.querySelectorAll('[role=menuitem]')], i = its.indexOf(document.activeElement);
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kbClose(true); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); its[(i + 1) % its.length].focus(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); its[(i - 1 + its.length) % its.length].focus(); }
  else if (e.key === 'Home') { e.preventDefault(); its[0].focus(); }
  else if (e.key === 'End') { e.preventDefault(); its[its.length - 1].focus(); }
  else if (e.key === 'Tab') kbClose();
}, true);
addEventListener('scroll', () => kbPos(), true);
addEventListener('resize', () => kbClose());

init();
}
