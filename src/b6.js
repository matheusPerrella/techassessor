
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
