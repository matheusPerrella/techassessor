
/* ---------- idioma: português (principal), inglês e espanhol ---------- */
const I18N = new Map();
for (const l of I18N_TSV.split('\n')) { const [p, e, s] = l.split('\t'); if (p && e) I18N.set(p, {en: e, es: s || e}); }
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
