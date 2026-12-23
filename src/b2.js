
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
