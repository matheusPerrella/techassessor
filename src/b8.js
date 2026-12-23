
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
</script>
</body>
</html>
