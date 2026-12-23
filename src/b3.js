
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
