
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
