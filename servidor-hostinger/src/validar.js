// Validação no servidor de tudo o que o navegador manda gravar. O front-end também valida, mas aqui é o que vale.
import {Falha} from './util.js';

const MES = /^\d{4}-(0[1-9]|1[0-2])$/;
const ID = /^[A-Za-z0-9_-]{1,40}$/;
const PROIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);
export const CAMINHO = /^(cfg|cot|pagas|lists\/(lanc|rec|ops|metas)\/[A-Za-z0-9_-]{1,40})$/;
const IMG = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

const erro = (onde, msg) => { throw new Falha(422, 'invalid_argument', `Dado recusado (${onde}): ${msg}`); };
const dataOk = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
const num = (v, onde, min, max) => { if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) erro(onde, `número fora do intervalo ${min} a ${max}`); };
const int = (v, onde, min, max) => { num(v, onde, min, max); if (!Number.isInteger(v)) erro(onde, 'precisa ser número inteiro'); };
const str = (v, onde, max, min = 0) => { if (typeof v !== 'string' || v.length > max || v.length < min) erro(onde, `texto precisa ter de ${min} a ${max} caracteres`); };
const opt = (o, k, f) => { if (o[k] !== undefined && o[k] !== null) f(o[k], k); };
const obj = (v, onde) => { if (!v || typeof v !== 'object' || Array.isArray(v)) erro(onde, 'formato inválido'); };

// imagem pequena (logo do cartão, foto da conta): só PNG, JPEG ou WEBP de verdade, nunca SVG
export function imagemOk(s, max = 90000) {
  if (typeof s !== 'string') return false;
  const m = IMG.exec(s); if (!m) return false;
  const b = Buffer.from(m[2], 'base64');
  if (!b.length || b.length > max) return false;
  if (m[1] === 'png') return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (m[1] === 'jpeg') return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  return b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP';
}

// Regras gerais para qualquer documento: profundidade, tamanho, tipos e textos perigosos
function estrutura(v, onde, d, cont) {
  if (++cont.n > 60000) erro(onde, 'documento grande demais');
  if (d > 8) erro(onde, 'aninhamento profundo demais');
  if (v === null || typeof v === 'boolean') return;
  if (typeof v === 'number') { if (!Number.isFinite(v) || Math.abs(v) > 1e13) erro(onde, 'número inválido'); return; }
  if (typeof v === 'string') {
    if (v.startsWith('data:')) { if (!imagemOk(v)) erro(onde, 'imagem inválida (use PNG, JPEG ou WEBP de até 90 KB)'); return; }
    if (v.length > 2000) erro(onde, 'texto longo demais');
    if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)) erro(onde, 'caracteres de controle não são aceitos');
    if (/^\s*(javascript|vbscript|data|file):/i.test(v)) erro(onde, 'endereço não permitido');
    return;
  }
  if (Array.isArray(v)) { if (v.length > 2000) erro(onde, 'lista grande demais'); v.forEach((x, i) => estrutura(x, onde + '[' + i + ']', d + 1, cont)); return; }
  if (typeof v !== 'object') erro(onde, 'tipo não aceito');
  for (const k of Object.keys(v)) {
    if (PROIBIDAS.has(k) || !k.length || k.length > 120 || /[\u0000-\u001f]/.test(k)) erro(onde, 'nome de campo inválido');
    if (k === 'url' && v[k] !== '' && v[k] != null && !(typeof v[k] === 'string' && /^https:\/\/[^\s"'<>]{3,300}$/.test(v[k]))) erro(onde + '.url', 'endereço precisa começar com https://');
    estrutura(v[k], onde + '.' + k, d + 1, cont);
  }
}

function lancamento(e, onde) {
  obj(e, onde);
  if (!['r', 'd'].includes(e.t)) erro(onde + '.t', 'tipo precisa ser receita ou despesa');
  str(e.desc, onde + '.desc', 200, 1);
  num(e.v, onde + '.v', 0.01, 1e10);
  if (!dataOk(e.d)) erro(onde + '.d', 'data inválida');
  opt(e, 'cat', (x, k) => str(x, onde + '.' + k, 80));
  opt(e, 'pg', (x, k) => str(x, onde + '.' + k, 40));
  opt(e, 'n', (x, k) => int(x, onde + '.' + k, 1, 600));
  opt(e, 'p0', (x, k) => int(x, onde + '.' + k, 1, 600));
  opt(e, 'c', (x, k) => num(x, onde + '.' + k, 0, 1e14));
}
function recorrente(r, onde) {
  obj(r, onde);
  if (!['r', 'd'].includes(r.t)) erro(onde + '.t', 'tipo precisa ser receita ou despesa');
  str(r.desc, onde + '.desc', 200, 1);
  num(r.v, onde + '.v', 0.01, 1e10);
  opt(r, 'cat', (x, k) => str(x, onde + '.' + k, 80));
  opt(r, 'pg', (x, k) => str(x, onde + '.' + k, 40));
  opt(r, 'dia', (x, k) => int(x, onde + '.' + k, 1, 31));
  if (!MES.test(r.ini || '')) erro(onde + '.ini', 'mês inicial inválido');
  opt(r, 'fim', (x, k) => { if (!MES.test(x)) erro(onde + '.' + k, 'mês final inválido'); });
  opt(r, 'skip', (x, k) => { if (!Array.isArray(x) || x.length > 600 || x.some(m => !MES.test(m))) erro(onde + '.' + k, 'lista de meses inválida'); });
  opt(r, 'ov', (x, k) => {
    obj(x, onde + '.' + k);
    for (const [m, o] of Object.entries(x)) {
      if (!MES.test(m)) erro(onde + '.ov', 'mês inválido');
      if (o === null) continue;
      obj(o, onde + '.ov.' + m);
      opt(o, 'desc', (y, kk) => str(y, onde + '.ov.' + kk, 200, 1));
      opt(o, 'v', (y, kk) => num(y, onde + '.ov.' + kk, 0.01, 1e10));
      opt(o, 'cat', (y, kk) => str(y, onde + '.ov.' + kk, 80));
      opt(o, 'pg', (y, kk) => str(y, onde + '.ov.' + kk, 40));
      opt(o, 'dia', (y, kk) => int(y, onde + '.ov.' + kk, 1, 31));
    }
  });
  opt(r, 'c', (x, k) => num(x, onde + '.' + k, 0, 1e14));
}
function config(c) {
  opt(c, 'ini', x => { if (!MES.test(x)) erro('cfg.ini', 'mês inválido'); });
  opt(c, 'onb', x => { if (typeof x !== 'boolean') erro('cfg.onb', 'precisa ser sim ou não'); });
  opt(c, 'cards', x => {
    obj(x, 'cfg.cards');
    if (Object.keys(x).length > 40) erro('cfg.cards', 'cartões demais');
    for (const [k, cd] of Object.entries(x)) {
      if (!ID.test(k)) erro('cfg.cards', 'identificador de cartão inválido');
      if (cd === null) continue;
      obj(cd, 'cfg.cards.' + k);
      str(cd.nome, `cfg.cards.${k}.nome`, 40, 1);
      int(cd.fecha, `cfg.cards.${k}.fecha`, 1, 31);
      int(cd.vence, `cfg.cards.${k}.vence`, 1, 31);
      opt(cd, 'limite', y => num(y, `cfg.cards.${k}.limite`, 0, 1e10));
      opt(cd, 'banco', y => str(y, `cfg.cards.${k}.banco`, 30));
      opt(cd, 'cor', y => { if (!/^#[0-9a-f]{6}$/i.test(y)) erro(`cfg.cards.${k}.cor`, 'cor inválida'); });
      opt(cd, 'logo', y => { if (!imagemOk(y, 70000)) erro(`cfg.cards.${k}.logo`, 'imagem inválida'); });
    }
  });
  opt(c, 'orc', x => { obj(x, 'cfg.orc'); for (const [k, o] of Object.entries(x)) { if (!ID.test(k)) erro('cfg.orc', 'identificador inválido'); if (o === null) continue; obj(o, 'cfg.orc.' + k); str(o.c, 'cfg.orc.' + k + '.c', 80, 1); num(o.v, 'cfg.orc.' + k + '.v', 0, 1e10); } });
  opt(c, 'cats', x => { obj(x, 'cfg.cats'); for (const [k, l] of Object.entries(x)) { if (!['r', 'd'].includes(k)) erro('cfg.cats', 'tipo inválido'); if (l !== null && (!Array.isArray(l) || l.length > 300 || l.some(s => typeof s !== 'string' || s.length > 80))) erro('cfg.cats.' + k, 'lista de categorias inválida'); } });
  opt(c, 'acomp', x => { if (!Array.isArray(x) || x.length > 100 || x.some(s => typeof s !== 'string' || !/^[A-Z0-9^.]{1,20}$/.test(s))) erro('cfg.acomp', 'lista de ativos inválida'); });
  opt(c, 'ui', x => { obj(x, 'cfg.ui'); if (JSON.stringify(x).length > 30000) erro('cfg.ui', 'preferências grandes demais'); });
}
function cotacoes(c) {
  for (const [k, q] of Object.entries(c)) {
    if (!/^[A-Za-z0-9^._-]{1,60}$/.test(k)) erro('cot', 'código de ativo inválido');
    if (q === null) continue;
    obj(q, 'cot.' + k);
    opt(q, 'p', y => num(y, 'cot.' + k + '.p', 0, 1e13));
    opt(q, 'ch', y => num(y, 'cot.' + k + '.ch', -1e6, 1e6));
    opt(q, 'quando', y => str(y, 'cot.' + k + '.quando', 60));
    opt(q, 'src', y => str(y, 'cot.' + k + '.src', 20));
  }
}
function meta(m) {
  opt(m, 'nome', x => str(x, 'meta.nome', 80, 1));
  opt(m, 'alvo', x => num(x, 'meta.alvo', 0, 1e10));
  opt(m, 'prazo', x => { if (!dataOk(x) && !MES.test(x)) erro('meta.prazo', 'data inválida'); });
  opt(m, 'ap', x => { obj(x, 'meta.ap'); for (const [k, a] of Object.entries(x)) { if (!ID.test(k)) erro('meta.ap', 'identificador inválido'); if (a === null) continue; obj(a, 'meta.ap.' + k); num(a.v, 'meta.ap.' + k + '.v', -1e10, 1e10); if (!dataOk(a.d)) erro('meta.ap.' + k + '.d', 'data inválida'); } });
}

export function validarDoc(caminho, d) {
  if (!CAMINHO.test(caminho)) erro('caminho', 'caminho não permitido');
  obj(d, caminho);
  const tam = Buffer.byteLength(JSON.stringify(d));
  if (tam > (caminho === 'cfg' ? 900000 : 512000)) erro(caminho, 'documento grande demais');
  estrutura(d, caminho, 0, {n: 0});
  const [, col, id] = caminho.split('/');
  if (caminho === 'cfg') config(d);
  else if (caminho === 'cot') cotacoes(d);
  else if (col === 'lanc') {
    if (!MES.test(id)) erro(caminho, 'o mês do documento é inválido');
    opt(d, 'm', x => { if (x !== id) erro(caminho + '.m', 'mês diferente do documento'); });
    opt(d, 'items', x => { obj(x, caminho + '.items'); if (Object.keys(x).length > 3000) erro(caminho, 'lançamentos demais no mês'); for (const [k, e] of Object.entries(x)) { if (!ID.test(k)) erro(caminho + '.items', 'identificador inválido'); lancamento(e, caminho + '.items.' + k); } });
  }
  else if (col === 'rec') recorrente(d, caminho);
  else if (col === 'metas') meta(d);
  else if (col === 'ops') { opt(d, 'at', x => str(x, caminho + '.at', 60, 1)); }
  return tam;
}

// mesma regra de mesclagem do banco do app: mapas se juntam e null apaga o campo
export function mesclar(alvo, parcial) {
  for (const k of Object.keys(parcial)) {
    if (PROIBIDAS.has(k)) erro('mesclar', 'nome de campo inválido');
    const v = parcial[k];
    if (v === null) delete alvo[k];
    else if (v && typeof v === 'object' && !Array.isArray(v) && alvo[k] && typeof alvo[k] === 'object' && !Array.isArray(alvo[k])) mesclar(alvo[k], v);
    else alvo[k] = structuredClone(v);
  }
  return alvo;
}
