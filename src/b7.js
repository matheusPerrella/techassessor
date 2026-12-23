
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
