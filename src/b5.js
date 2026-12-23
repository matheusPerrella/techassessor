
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
