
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
