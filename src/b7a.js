
/* ---------- preferências da conta: menu, cor, largura, privacidade ---------- */
const NAVI = {inicio: ['layout-dashboard', 'Visão geral'], receitas: ['circle-arrow-down', 'Receitas'], despesas: ['circle-arrow-up', 'Despesas'], cartoes: ['credit-card', 'Cartões'], parcelas: ['layers', 'Parcelamentos'], fixos: ['receipt', 'Assinaturas'], orcamento: ['chart-pie', 'Orçamento'], metas: ['target', 'Metas'], investimentos: ['chart-line', 'Investimentos'], insights: ['lightbulb', 'Insights'], config: ['settings', 'Configurações']};
const DEFORD = ['inicio', 'receitas', 'despesas', 'cartoes', 'parcelas', 'fixos', 'orcamento', 'metas', 'investimentos', 'insights', 'config'];
const PALS = [['azul', 'Azul', '#3ea2f2', '#6cc3ff'], ['turquesa', 'Turquesa', '#14b8a6', '#2dd4bf'], ['verde', 'Verde', '#22c55e', '#4ade80'], ['violeta', 'Violeta', '#7c4ddb', '#b197fc'], ['indigo', 'Índigo', '#5458e8', '#8b93fa'], ['grafite', 'Grafite', '#5b6b82', '#9aa9bd']];
const DEFUI = {ord: DEFORD, ocu: [], swo: 252, rh: 0, cor: 'azul', ini: 'inicio', bl: 15, priv: 0, tour: 0, vistos: {}};
function ui() {
  const u = {...DEFUI, ...((S.cfg && S.cfg.ui) || {}), ...S.uiPend};
  const ord = (Array.isArray(u.ord) ? u.ord : []).filter(v => NAVI[v]);
  for (const v of DEFORD) if (!ord.includes(v)) ord.splice(v === 'config' ? ord.length : Math.max(0, ord.indexOf('config') < 0 ? ord.length : ord.indexOf('config')), 0, v);
  u.ord = [...new Set(ord)];
  u.ocu = (Array.isArray(u.ocu) ? u.ocu : []).filter(v => NAVI[v] && v !== 'config');
  u.swo = Math.min(360, Math.max(200, +u.swo || 252)); u.rh = u.rh ? 1 : 0; u.priv = u.priv ? 1 : 0;
  if (!PALS.some(p => p[0] === u.cor)) u.cor = 'azul';
  if (!NAVI[u.ini]) u.ini = 'inicio';
  u.bl = [0, 5, 15, 30, 60].includes(+u.bl) ? +u.bl : 15;
  u.tour = u.tour ? 1 : 0; u.vistos = u.vistos && typeof u.vistos === 'object' ? u.vistos : {};
  if (!['pt', 'en', 'es'].includes(u.lang)) u.lang = LANG;
  for (const [k, vs] of Object.entries(LAYG)) if (!vs.includes(u[k])) u[k] = vs[0];
  u.gr = u.gr && typeof u.gr === 'object' ? u.gr : {}; u.lay = u.lay && typeof u.lay === 'object' ? u.lay : {};
  return u;
}
let uiKey = '';
function uiSync() {
  logoSync();
  if (!S.ready.has('cfg') && !Object.keys(S.uiPend).length) { if (!uiKey) navHTML(DEFUI); return; }
  const u = ui(), k = JSON.stringify(u); if (k === uiKey) return; uiKey = k;
  const h = document.documentElement;
  h.dataset.cor = u.cor; store('cor', u.cor);
  if (!h.classList.contains('rzing')) h.style.setProperty('--swo', u.swo + 'px'); store('swo', String(u.swo));
  h.classList.toggle('rh', !!u.rh); store('rh', u.rh ? '1' : '0');
  h.classList.toggle('priv', !!u.priv);
  const o = $('#olho'); o.setAttribute('aria-pressed', !!u.priv); o.setAttribute('aria-label', u.priv ? 'Mostrar valores' : 'Ocultar valores'); o.title = o.getAttribute('aria-label'); o.querySelector('use').setAttribute('href', u.priv ? '#i-eye-off' : '#i-eye');
  $('#rz').setAttribute('aria-valuenow', u.swo);
  setLang(u.lang);
  layGlobal(u);
  navHTML(u);
}
function navHTML(u) {
  const v = view();
  $('#nav').innerHTML = u.ord.filter(x => !u.ocu.includes(x)).map(x => `<a class="nv" href="#${x}" title="${esc(NAVI[x][1])}" aria-label="${esc(NAVI[x][1])}" aria-current="${x === v ? 'page' : 'false'}"><svg class="ic"><use href="#i-${NAVI[x][0]}"/></svg><span>${esc(NAVI[x][1])}</span></a>`).join('');
}
async function saveUI(ch) {
  S.uiPend = {...S.uiPend, ...ch}; uiKey = ''; draw();
  try { await merge(R.cfg(), {ui: ch}); } catch (x) { toast(failMsg(x)); }
}
const darkNow = () => { const m = document.documentElement.dataset.mode; return m ? m === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
function swmSync() { const on = darkNow(), b = $('#swm'); b.setAttribute('aria-checked', on); b.querySelector('use').setAttribute('href', on ? '#i-moon' : '#i-sun'); }

/* ---------- contas, senha e bloqueio ---------- */
const AU = {doc: null, acc: null, st: 'carregando', fails: 0, wait: 0, last: Date.now(), legado: false, msg: ''};
const tenc = new TextEncoder(), b64 = u8 => btoa(String.fromCharCode(...u8)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), rnd = n => crypto.getRandomValues(new Uint8Array(n));
const ITER = 210000, RCA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
async function pbk(pw, salt, it) { const k = await crypto.subtle.importKey('raw', tenc.encode(pw), 'PBKDF2', false, ['deriveBits']); return b64(new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: it}, k, 256))); }
const eqc = (a, b) => { if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; };
async function mkHash(pw) { const salt = b64(rnd(16)); return {salt, hash: await pbk(pw, salt, ITER), it: ITER}; }
async function okHash(pw, h) { return !!(h && h.salt && h.hash) && eqc(await pbk(pw, h.salt, h.it || ITER), h.hash); }
const mkCode = () => { const r = rnd(12); let s = ''; for (let i = 0; i < 12; i++) s += RCA[r[i] % 32]; return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`; };
const normCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const normUser = s => String(s || '').trim().toLowerCase();
const okEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const contas = () => Object.entries((AU.doc && AU.doc.contas) || {}).filter(([, a]) => a && a.pw && a.usuario).map(([id, a]) => ({...a, id}));
const contaAt = () => contas().find(a => a.id === AU.acc) || null;
async function authSave(id, ch) {
  if (window.__SRV) { const p = {}; for (const k of ['nome', 'tel', 'foto']) if (k in ch) p[k] = ch[k]; if (Object.keys(p).length) await window.__SRV.salvarConta(p); const c = {...((AU.doc && AU.doc.contas) || {})}; c[id] = {...(c[id] || {}), ...p}; AU.doc = {...(AU.doc || {}), contas: c}; return; }
  await merge(R.auth(), {contas: {[id]: ch}}); const c = {...((AU.doc && AU.doc.contas) || {})}; c[id] = {...(c[id] || {}), ...ch}; AU.doc = {...(AU.doc || {}), contas: c}; }
const lockUI = on => { const h = document.documentElement; h.classList.toggle('lk', on); for (const el of [$('#side'), $('.main')]) el.inert = on; $('#auth').hidden = !on; };

async function authStart() {
  AU.st = 'carregando'; authDraw();
  let snap = null;
  for (let t = 0; t < 3 && !snap; t++) { try { const s = await R.auth().get(); if (s.exists || !(s.metadata && s.metadata.fromCache)) snap = s; } catch {} if (!snap) await new Promise(r => setTimeout(r, 1200)); }
  if (!snap) { AU.st = 'erro'; authDraw(); return; }
  AU.doc = snap.exists ? snap.data() : {contas: {}};
  if (!contas().length) { try { const c = await db.doc(`data/users/${uid}/cfg`).get(); AU.legado = !!c.exists; } catch { AU.legado = false; } }
  AU.st = contas().length ? 'entrar' : 'novo'; authDraw();
}
function authField(k, l, t, ac, extra = '') { const inp = `<input id="au_${k}" name="${k}" type="${t}" autocomplete="${ac}" ${t === 'password' ? 'autocapitalize="none" autocorrect="off" spellcheck="false" ' : ''}${extra}>`; return `<div class="f"><label for="au_${k}">${esc(l)}</label>${t === 'password' ? `<div class="pw">${inp}<button type="button" class="pwv" aria-label="Mostrar senha" aria-pressed="false" title="Mostrar senha"><svg class="ic" aria-hidden="true"><use href="#i-eye"/></svg></button></div>` : inp}</div>`; }
function authDraw() {
  const st = AU.st, b = $('#authb'), head = (t, s) => `<div class="abh"><span class="logo" aria-hidden="true">${AU.st === 'lock' && contaAt() ? avHTML(contaAt()) : 'R$'}</span><div><h2 id="authh">${esc(t)}</h2>${s ? `<p class="sm2">${esc(s)}</p>` : ''}</div></div>`, err = '<p class="err" id="auerr" role="alert"></p>';
  lockUI(st !== 'ok'); logoSync();
  if (st === 'ok') { b.innerHTML = ''; return; }
  const a = contaAt();
  if (st === 'carregando') b.innerHTML = head('Controle financeiro', 'Carregando…');
  else if (st === 'semdb') b.innerHTML = head('Controle financeiro', AU.msg || 'Entre na sua conta do Claude para usar o controle financeiro.');
  else if (st === 'erro') b.innerHTML = head('Não foi possível carregar', 'As contas não carregaram agora. Verifique a conexão.') + '<div class="bt"><button class="btn pri" data-a="tentar">Tentar de novo</button></div>';
  else if (st === 'entrar') b.innerHTML = head('Entrar', 'Use seu usuário e sua senha.') + `<form data-f="entrar" novalidate>${authField('usuario', 'Usuário', 'text', 'username', 'autocapitalize="none" spellcheck="false" required')}${authField('senha', 'Senha', 'password', 'current-password', 'required')}${err}<div class="bt"><button class="btn pri">Entrar</button></div></form><div class="lks"><button class="lnk" data-a="rec">Esqueci a senha</button><button class="lnk" data-a="novo">Criar outra conta</button></div>`;
  else if (st === 'lock') b.innerHTML = head('Tela bloqueada', a ? `Olá, ${a.nome}. Digite sua senha para continuar.` : 'Digite sua senha para continuar.') + `<form data-f="lock" novalidate><input type="text" name="usuario" autocomplete="username" value="${esc(a ? a.usuario : '')}" hidden>${authField('senha', 'Senha', 'password', 'current-password', 'required')}${err}<div class="bt"><button class="btn pri">Desbloquear</button></div></form><div class="lks"><button class="lnk" data-a="rec">Esqueci a senha</button><button class="lnk" data-a="sair">Entrar com outra conta</button></div>`;
  else if (st === 'novo') { const pri = !contas().length; b.innerHTML = head(pri ? 'Criar sua conta' : 'Criar outra conta', pri ? (AU.legado ? 'Esta conta vai ficar com os dados que já estão no controle.' : 'Seus dados ficam guardados nesta conta.') : 'A conta nova começa vazia, com dados separados das outras.') + `<form data-f="novo" novalidate>${authField('nome', 'Seu nome', 'text', 'name', 'required maxlength="60"')}${authField('usuario', 'Usuário para entrar', 'text', 'username', 'autocapitalize="none" spellcheck="false" required maxlength="30"')}<p class="hint" style="margin-top:-8px">Letras, números, ponto, hífen ou sublinhado.</p>${authField('email', 'E-mail', 'email', 'email', 'required maxlength="120"')}${authField('tel', 'Telefone (opcional)', 'tel', 'tel', 'maxlength="25"')}${authField('senha', 'Senha', 'password', 'new-password', 'required')}<p class="hint" style="margin-top:-8px">Pelo menos 6 caracteres. Quanto maior, mais segura.</p>${authField('senha2', 'Repita a senha', 'password', 'new-password', 'required')}${err}<div class="bt"><button class="btn pri">Criar conta</button></div></form>${pri ? '' : '<div class="lks"><button class="lnk" data-a="entrar">Voltar para entrar</button></div>'}`; }
  else if (st === 'rec') b.innerHTML = head('Recuperar a senha', 'Use o código de recuperação que apareceu quando a conta foi criada.') + `<form data-f="rec" novalidate>${authField('usuario', 'Usuário ou e-mail', 'text', 'username', 'autocapitalize="none" spellcheck="false" required')}${authField('codigo', 'Código de recuperação', 'text', 'one-time-code', 'autocapitalize="characters" spellcheck="false" required placeholder="XXXX-XXXX-XXXX"')}${authField('senha', 'Nova senha', 'password', 'new-password', 'required')}${authField('senha2', 'Repita a nova senha', 'password', 'new-password', 'required')}${err}<div class="bt"><button class="btn pri">Trocar a senha</button></div></form><p class="sm2" style="margin-top:12px">Sem o código não dá para recuperar a senha por aqui. O envio por e-mail ainda não está ligado.</p><div class="lks"><button class="lnk" data-a="${AU.acc ? 'lock' : 'entrar'}">Voltar</button></div>`;
  else if (st === 'codigo') b.innerHTML = head('Guarde seu código', 'Ele é a forma de recuperar a conta se você esquecer a senha. Ele não aparece de novo.') + `<div class="cod" id="aucod">${esc(AU.code || '')}</div><div class="bt" style="margin-top:0"><button class="btn" data-a="copiar"><svg class="ic"><use href="#i-check"/></svg>Copiar código</button></div><label class="ck" style="margin-top:10px"><input type="checkbox" id="auok">Anotei o código num lugar seguro</label><div class="bt"><button class="btn pri" data-a="seguir" disabled>Continuar</button></div>`;
  const first = b.querySelector('input:not([hidden]):not([type=checkbox])'); if (first) setTimeout(() => first.focus(), 30);
}
const auErr = m => { const e = $('#auerr'); if (e) e.textContent = m; };
async function entrou(a) {
  histLimpa();
  AU.acc = a.id; AU.fails = 0; AU.last = Date.now();
  const novaPf = a.base === 'legado' ? null : a.id;
  if (S.perfil !== novaPf || !S.uns.length) { sairDados(); S.perfil = novaPf; sub(); }
  authSave(a.id, {ult: new Date().toISOString()}).catch(() => {});
  AU.st = 'ok'; authDraw(); uiKey = ''; draw();
  if (!location.hash || location.hash === '#') { const go = () => { const u = ui(); if (u.ini !== 'inicio') location.hash = '#' + u.ini; }; if (S.ready.has('cfg')) go(); else setTimeout(go, 1500); }
}
function sairDados() {
  histLimpa();
  for (const f of S.uns) try { f(); } catch {} S.uns = []; clearTimeout(S.slowT);
  Object.assign(S, {cfg: null, lanc: {}, rec: {}, ops: {}, metas: {}, cot: {}, pagas: {}, uiPend: {}, cv: {}, open: new Set()}); S.ready.clear(); uiKey = ''; draw();
}
function bloquear() { if (AU.st !== 'ok') return; AU.st = 'lock'; dlg.open && dlg.close(); authDraw(); }
function sairConta() { if (window.__SRV) return window.__SRV.sair(); AU.acc = null; sairDados(); S.perfil = null; AU.st = contas().length ? 'entrar' : 'novo'; authDraw(); }
async function authSubmit(f, form) {
  const g = k => (form.elements[k] ? form.elements[k].value : ''), btn = form.querySelector('.btn.pri');
  if (AU.wait > Date.now()) return auErr(`Muitas tentativas. Espere ${Math.ceil((AU.wait - Date.now()) / 1000)} segundos.`);
  const falhou = m => { AU.fails++; if (AU.fails >= 5) AU.wait = Date.now() + Math.min(300, 30 * 2 ** (AU.fails - 5)) * 1000; auErr(m); };
  btn.disabled = true; const t0 = btn.textContent; btn.textContent = 'Aguarde…';
  try {
    if (f === 'lock' && window.__SRV) {
      if (!g('senha')) return auErr('Digite sua senha.');
      await window.__SRV.desbloquear(g('senha')); AU.last = Date.now(); AU.st = 'ok'; authDraw(); draw();
    } else if (f === 'entrar' || f === 'lock') {
      const u = normUser(f === 'lock' ? (contaAt() || {}).usuario : g('usuario')), a = contas().find(x => x.usuario === u);
      if (!u || !g('senha')) return auErr('Preencha usuário e senha.');
      if (!a || !(await okHash(g('senha'), a.pw))) return falhou(f === 'lock' ? 'Senha incorreta.' : 'Usuário ou senha incorretos.');
      await entrou(a);
    } else if (f === 'novo') {
      const nome = g('nome').trim().replace(/\s+/g, ' '), u = normUser(g('usuario')), email = g('email').trim().toLowerCase(), tel = g('tel').trim(), pw = g('senha');
      if (!nome) return auErr('Preencha seu nome.');
      if (!/^[a-z0-9._-]{3,30}$/.test(u)) return auErr('O usuário precisa ter de 3 a 30 letras ou números, sem espaços.');
      if (contas().some(x => x.usuario === u)) return auErr('Esse usuário já existe. Escolha outro.');
      if (!okEmail(email)) return auErr('Confira o e-mail.');
      if (tel && !/^[+()\d\s-]{8,25}$/.test(tel)) return auErr('Confira o telefone.');
      if (pw.length < 6) return auErr('A senha precisa ter pelo menos 6 caracteres.');
      if (pw !== g('senha2')) return auErr('As duas senhas não são iguais.');
      const id = 'a' + nid(), code = mkCode(), base = contas().length ? 'pf' : 'legado';
      await authSave(id, {nome, usuario: u, email, tel, pw: await mkHash(pw), rc: await mkHash(normCode(code)), base, criado: new Date().toISOString()});
      AU.code = code; AU.depois = id; AU.st = 'codigo'; authDraw();
    } else if (f === 'rec') {
      const q = normUser(g('usuario')), a = contas().find(x => x.usuario === q || x.email === q), pw = g('senha');
      if (!q || !g('codigo')) return auErr('Preencha usuário e código.');
      if (pw.length < 6) return auErr('A nova senha precisa ter pelo menos 6 caracteres.');
      if (pw !== g('senha2')) return auErr('As duas senhas não são iguais.');
      if (!a || !(await okHash(normCode(g('codigo')), a.rc))) return falhou('Usuário ou código incorretos.');
      const code = mkCode();
      await authSave(a.id, {pw: await mkHash(pw), rc: await mkHash(normCode(code))});
      AU.code = code; AU.depois = a.id; AU.st = 'codigo'; authDraw();
    }
  } catch (x) { auErr(failMsg(x)); } finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = t0; } }
}
$('#authb').addEventListener('submit', e => { const f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault(); authSubmit(f.dataset.f, f); });
$('#authb').addEventListener('change', e => { if (e.target.id === 'auok') $('#authb [data-a="seguir"]').disabled = !e.target.checked; });
$('#authb').addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (window.__SRV && (a === 'tentar' || a === 'rec' || a === 'sair')) return a === 'tentar' ? location.reload() : window.__SRV.sair(a === 'rec' ? '/esqueci' : '/login');
  if (a === 'tentar') return authStart();
  if (a === 'sair') return sairConta();
  if (a === 'copiar') { try { await navigator.clipboard.writeText(AU.code); b.lastChild.textContent = 'Copiado'; } catch { const r = document.createRange(); r.selectNodeContents($('#aucod')); getSelection().removeAllRanges(); getSelection().addRange(r); b.lastChild.textContent = 'Selecionado: copie com Ctrl+C'; } return; }
  if (a === 'seguir') { const c = contas().find(x => x.id === AU.depois); AU.code = ''; AU.depois = null; if (c && AU.acc === c.id && S.uns.length) { AU.st = 'ok'; authDraw(); return; } if (c) return entrou(c); AU.st = 'entrar'; return authDraw(); }
  AU.st = a; authDraw();
});
/* olho nos campos de senha: mostra o que foi digitado antes de confirmar */
document.addEventListener('click', e => {
  const b = e.target.closest('.pwv'); if (!b) return; const i = b.parentNode.querySelector('input'); if (!i) return;
  const show = i.type === 'password'; i.type = show ? 'text' : 'password';
  const l = show ? 'Ocultar senha' : 'Mostrar senha'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', l); b.title = l; b.querySelector('use').setAttribute('href', show ? '#i-eye-off' : '#i-eye');
  i.focus(); const n = i.value.length; try { i.setSelectionRange(n, n); } catch {}
});
/* bloqueio automático por falta de uso */
for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll']) addEventListener(ev, () => { AU.last = Date.now(); }, {passive: true, capture: true});
const autoLock = () => { const m = ui().bl; if (AU.st === 'ok' && m > 0 && Date.now() - AU.last > m * 60000) bloquear(); };
setInterval(autoLock, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden) autoLock(); });

/* ---------- tela de configurações ---------- */
function rConfigMais() {
  const u = ui(), a = contaAt();
  rConfigSec();
  $('#cfav').innerHTML = a ? avHTML(a) : '?'; $('#cffoto').querySelector('span').textContent = a && fotoOk(a.foto) ? 'Trocar foto' : 'Colocar foto'; $('#cffx').hidden = !(a && fotoOk(a.foto)); $('#cfavh').hidden = !!(a && fotoOk(a.foto)); $('#cffoto').disabled = !a; $('#cfnm').textContent = a ? a.nome : 'Sem conta conectada'; $('#cfus').textContent = a ? '@' + a.usuario : '';
  $('#cfdados').innerHTML = a ? [['E-mail', a.email || '—'], ['Telefone', a.tel || '—'], ['Último acesso', a.ult ? new Date(a.ult).toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'}) : '—']].map(([k, v]) => `<li><span>${esc(k)}</span><b>${esc(v)}</b></li>`).join('') : '';
  for (const id of ['#cfed', '#cfpw', '#cfrc', '#cflk', '#cfout']) $(id).disabled = !a;
  const sel = $('#cfbl'); if (document.activeElement !== sel) sel.value = String(u.bl);
  $('#cfpriv').checked = !!u.priv; $('#cftour').checked = !!u.tour;
  const lp = $('#cflay'); if (lp && !lp.children.length) lp.innerHTML = Object.keys(LAYB).filter(v => NAVI[v]).map(v => `<button type="button" class="acb" data-lay="${v}">${ico(NAVI[v][0])}<span>${esc(NAVI[v][1])}</span></button>`).join('');
  const ol = $('#cford');
  if (!document.documentElement.classList.contains('dragging')) {
    const fa = document.activeElement, fk = fa && ol.contains(fa) ? [fa.closest('li').dataset.v, fa.classList.contains('grip') ? '.grip' : 'input'] : S.ordFoco ? [S.ordFoco, '.grip'] : null; S.ordFoco = null;
    ol.innerHTML = u.ord.map((v, n) => { const off = u.ocu.includes(v), L = NAVI[v][1]; return `<li data-v="${v}" class="${off ? 'off' : ''}"><button type="button" class="grip" aria-label="Mover ${esc(L)}. Arraste, ou use as setas para cima e para baixo.">${ico('grip-vertical')}</button><span class="n">${n + 1}</span>${ico(NAVI[v][0])}<span class="nm">${esc(L)}</span><input type="checkbox" class="tg" role="switch" data-k="vis" ${off ? '' : 'checked'} ${v === 'config' ? 'disabled' : ''} aria-label="Mostrar ${esc(L)} no menu"></li>`; }).join('');
    if (fk) { const el = ol.querySelector(`li[data-v="${fk[0]}"] ${fk[1]}`); if (el) el.focus({preventScroll: true}); }
  }
  const C = cards(), ks = Object.keys(C);
  $('#cfcards').innerHTML = ks.length ? ks.map(k => { const c = C[k], b = bancoDe(k, c); return `<li data-k="${esc(k)}">${cdiHTML(k, c)}<div><b>${esc(c.nome)}</b><small>${b && b[0] !== 'outro' ? esc(b[1]) + ' · ' : ''}fecha dia ${c.fecha} · vence dia ${c.vence}${c.limite ? ' · limite ' + money(c.limite) : ''}</small></div>${kebab([['data-ce', 'pencil', 'Editar'], ['data-cl', 'image', c.logo ? 'Trocar logo' : 'Colocar logo'], c.logo && ['data-clx', 'x', 'Tirar logo'], ['data-cx', 'trash-2', 'Excluir', 1]])}</li>`; }).join('') : '<li><div><small>Nenhum cartão cadastrado.</small></div></li>';
  const rg = $('#cfsw'); if (document.activeElement !== rg || rg.dataset.v !== String(u.swo)) { rg.value = u.swo; rg.dataset.v = String(u.swo); } $('#cfswv').textContent = (+rg.value || u.swo) + ' px';
  for (const r of $$('#cfrh input')) r.checked = +r.value === u.rh;
  const ini = $('#cfini'); if (document.activeElement !== ini) { ini.innerHTML = u.ord.map(v => `<option value="${v}">${esc(NAVI[v][1])}</option>`).join(''); ini.value = u.ini; }
  const pend = S.palSel || u.cor, pal = $('#cfpal');
  if (!pal.contains(document.activeElement) || pal.dataset.k !== pend) { pal.dataset.k = pend; pal.innerHTML = PALS.map(([k, n, l, dk]) => `<button type="button" role="radio" data-p="${k}" aria-checked="${k === pend}" tabindex="${k === pend ? 0 : -1}"><i style="--a1:${l};--a2:${dk}"></i><span>${esc(n)}${k === u.cor ? '<small>em uso</small>' : ''}</span></button>`).join(''); }
  const mock = t => `<div class="pvt">${t}</div><div class="pvx"><div class="pva"><b></b><span class="on">Visão geral</span><span>Despesas</span><span>Cartões</span></div><div class="pvm"><div class="pvk"><small>Saldo do mês</small><b>R$ 1.250,00</b></div><div class="pvg"><i style="height:55%"></i><i style="height:80%"></i><i style="height:40%"></i><i style="height:95%"></i><i style="height:65%"></i><i style="height:30%"></i></div><div class="pvr"><span class="pbn">+ Novo lançamento</span><span class="tag">Aberta</span></div></div></div>`;
  for (const [id, t] of [['#pvl', 'Modo claro'], ['#pvd', 'Modo escuro']]) { const el = $(id); if (el.dataset.k !== pend) { el.dataset.k = pend; el.dataset.cor = pend; el.innerHTML = mock(t); } }
  $('#cfapl').disabled = pend === u.cor; $('#cfdes').hidden = pend === u.cor;
  $('#cfpst').textContent = pend === u.cor ? `Cor em uso: ${PALS.find(p => p[0] === u.cor)[1]}.` : `Ainda não aplicada. A cor em uso é ${PALS.find(p => p[0] === u.cor)[1]}.`;
}
function dDados() {
  const a = contaAt(); if (!a) return;
  if (window.__SRV) return form({title: 'Editar dados da conta', note: `Usuário para entrar: ${a.usuario}. E-mail: ${a.email}. Para trocar o e-mail, use Segurança da conta.`, fields: [{k: 'nome', l: 'Nome', v: a.nome, req: 1}, {k: 'tel', l: 'Telefone (opcional)', v: a.tel || ''}],
    onSave: async o => { if (o.tel && !/^[+()\d\s-]{8,25}$/.test(o.tel)) throw {msg: 'Confira o telefone.'}; await authSave(a.id, {nome: String(o.nome).replace(/\s+/g, ' ').trim(), tel: o.tel || ''}); toast('Dados da conta salvos.'); draw(); }});
  form({title: 'Editar dados da conta', note: `Usuário para entrar: ${a.usuario}`, fields: [{k: 'nome', l: 'Nome', v: a.nome, req: 1}, {k: 'email', l: 'E-mail', v: a.email || '', req: 1}, {k: 'tel', l: 'Telefone (opcional)', v: a.tel || ''}],
    onSave: async o => { const email = String(o.email).toLowerCase(); if (!okEmail(email)) throw {msg: 'Confira o e-mail.'}; if (o.tel && !/^[+()\d\s-]{8,25}$/.test(o.tel)) throw {msg: 'Confira o telefone.'}; await authSave(a.id, {nome: String(o.nome).replace(/\s+/g, ' '), email, tel: o.tel || ''}); toast('Dados da conta salvos.'); draw(); }});
}
function dSenha() {
  const a = contaAt(); if (!a) return;
  if (window.__SRV) return form({title: 'Trocar senha', note: 'As outras sessões abertas da sua conta serão encerradas.', fields: [{k: 'atual', l: 'Senha atual', t: 'password', req: 1}, {k: 'nova', l: 'Nova senha', t: 'password', req: 1, h: 'Pelo menos 12 caracteres. Uma frase curta funciona bem.'}, {k: 'nova2', l: 'Repita a nova senha', t: 'password', req: 1}], save: 'Trocar senha',
    onSave: async o => { if (o.nova !== o.nova2) throw {msg: 'As duas senhas novas não são iguais.'}; await window.__SRV.trocarSenha(o.atual, o.nova); toast('Senha trocada. As outras sessões foram encerradas.'); }});
  form({title: 'Trocar senha', fields: [{k: 'atual', l: 'Senha atual', t: 'password', req: 1}, {k: 'nova', l: 'Nova senha', t: 'password', req: 1, h: 'Pelo menos 6 caracteres.'}, {k: 'nova2', l: 'Repita a nova senha', t: 'password', req: 1}], save: 'Trocar senha',
    onSave: async o => { if (!(await okHash(o.atual, a.pw))) throw {msg: 'A senha atual está incorreta.'}; if (String(o.nova).length < 6) throw {msg: 'A nova senha precisa ter pelo menos 6 caracteres.'}; if (o.nova !== o.nova2) throw {msg: 'As duas senhas novas não são iguais.'}; await authSave(a.id, {pw: await mkHash(o.nova)}); toast('Senha trocada.'); }});
}
function dCodigo() {
  if (window.__SRV) { location.href = '/conta'; return; }
  const a = contaAt(); if (!a) return;
  form({title: 'Novo código de recuperação', note: 'O código antigo deixa de valer. Confirme com sua senha.', fields: [{k: 'atual', l: 'Senha', t: 'password', req: 1}], save: 'Gerar código',
    onSave: async o => { if (!(await okHash(o.atual, a.pw))) throw {msg: 'Senha incorreta.'}; const code = mkCode(); await authSave(a.id, {rc: await mkHash(normCode(code))}); AU.code = code; AU.depois = a.id; setTimeout(() => { AU.st = 'codigo'; authDraw(); }, 50); }});
}

/* ---------- aviso de Caps Lock nos campos de senha ---------- */
function capsUI(i, on) {
  const f = i.closest('.f'); if (!f) return;
  let m = f.querySelector('.caps');
  if (!m) { m = document.createElement('p'); m.className = 'caps'; m.setAttribute('role', 'status'); f.appendChild(m); }
  m.textContent = on ? '⇪ Caps Lock está ligado' : ''; m.hidden = !on;
}
for (const ev of ['keydown', 'keyup', 'mousedown']) document.addEventListener(ev, e => { const i = e.target; if (i instanceof HTMLInputElement && i.closest('.pw') && e.getModifierState) capsUI(i, e.getModifierState('CapsLock')); }, true);
document.addEventListener('focusout', e => { const i = e.target; if (i instanceof HTMLInputElement && i.closest('.pw')) { const m = i.closest('.f') && i.closest('.f').querySelector('.caps'); if (m) m.hidden = true; } }, true);

/* ---------- bancos ---------- */
const BANCOS = [['nubank', 'Nubank', '#820ad1', 'NU'], ['itau', 'Itaú', '#ec7000', 'IT'], ['bradesco', 'Bradesco', '#cc092f', 'BR'], ['santander', 'Santander', '#e10000', 'SA'], ['bb', 'Banco do Brasil', '#f4c800', 'BB'], ['caixa', 'Caixa', '#005ca9', 'CX'], ['inter', 'Inter', '#ff7a00', 'IN'], ['c6', 'C6 Bank', '#242424', 'C6'], ['xp', 'XP', '#111111', 'XP'], ['btg', 'BTG Pactual', '#0b2d5b', 'BTG'], ['picpay', 'PicPay', '#11c76f', 'PP'], ['mercadopago', 'Mercado Pago', '#00a1e4', 'MP'], ['pagbank', 'PagBank', '#0fa37f', 'PB'], ['neon', 'Neon', '#00b8d9', 'NE'], ['will', 'Will Bank', '#f5d000', 'WB'], ['safra', 'Safra', '#0b2240', 'SF'], ['sicredi', 'Sicredi', '#3fa110', 'SI'], ['sicoob', 'Sicoob', '#00796b', 'SC'], ['porto', 'Porto Bank', '#0050c8', 'PO'], ['banrisul', 'Banrisul', '#00539f', 'BA'], ['digio', 'Digio', '#0a2c5a', 'DI'], ['original', 'Banco Original', '#00a868', 'OR'], ['outro', 'Outro banco', '#64748b', '+']];
const lumi = h => { const n = parseInt(h.slice(1), 16), f = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
const inkOn = h => lumi(h) > 0.33 ? '#111827' : '#ffffff';
const normT = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const bankName = k => (BANCOS.find(b => b[0] === k) || ['', ''])[1];
const sigla = n => { const w = String(n || '?').replace(/^(banco|cart[aã]o)\s+(d[oa]s?\s+)?/i, '').trim().split(/\s+/).filter(Boolean); return ((w.length > 1 ? w[0][0] + w[1][0] : (w[0] || '?').slice(0, 2)) || '?').toUpperCase(); };
function bancoDe(k, c) {
  const b = c && c.banco && BANCOS.find(x => x[0] === c.banco); if (b) return b;
  const n = normT(c && c.nome), kk = normT(k);
  return BANCOS.find(x => x[0] !== 'outro' && (kk === x[0] || (n.length > 1 && (n.includes(normT(x[1])) || (n.length > 2 && normT(x[1]).startsWith(n)))))) || null;
}
function cdiHTML(k, c, cls = 'cdi') { if (c && typeof c.logo === 'string' && /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(c.logo) && c.logo.length < 120000) return `<span class="${cls} lg" aria-hidden="true"><img src="${c.logo}" alt=""></span>`; const b = bancoDe(k, c), cor = b && b[0] !== 'outro' ? b[2] : null; return `<span class="${cls}"${cor ? ` style="background:${cor};color:${inkOn(cor)}"` : ''} aria-hidden="true">${esc(cor ? b[3] : sigla(c.nome))}</span>`; }
const bkIcon = b => `<span class="bki" style="background:${b[2]};color:${inkOn(b[2])}" aria-hidden="true">${esc(b[3])}</span>`;
function novaChave(banco, usadas) { let base = banco && banco !== 'outro' ? banco : 'c' + nid(), k = base, n = 2; while (usadas.has(k)) k = base + n++; usadas.add(k); return k; }

/* ---------- assistente do primeiro acesso: quais cartões você tem ---------- */
function dWizard(manual) {
  const C = cards(), ja = new Set(Object.entries(C).map(([k, c]) => (bancoDe(k, c) || [''])[0]).filter(Boolean));
  let sel = [], passo = 1, extra = '';
  const draw1 = () => {
    if (passo === 1) {
      dlg.innerHTML = `<form id="wzf"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(22px*var(--fz))">${manual ? 'Seus cartões' : 'Bem-vindo! Quais cartões você usa?'}</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 14px;font-size:calc(15px*var(--fz))">Toque nos bancos dos seus cartões de crédito. Eles já aparecem na página Cartões. Dá para mudar depois em Configurações.</p>
<div class="bkg" role="group" aria-label="Bancos">${BANCOS.map(b => { const tem = ja.has(b[0]) && b[0] !== 'outro', on = tem || sel.includes(b[0]); return `<button type="button" data-b="${b[0]}" aria-pressed="${on}" ${tem ? 'disabled title="Já cadastrado"' : ''}>${bkIcon(b)}<span>${esc(b[1])}${tem ? '<br><small class="mut">já cadastrado</small>' : ''}</span></button>`; }).join('')}</div>
<div class="f" id="wzo" ${sel.includes('outro') ? '' : 'hidden'}><label for="wzon">Nome do outro banco</label><input id="wzon" maxlength="30" value="${esc(extra)}" placeholder="Ex.: Credicard"></div>
<p class="err" id="derr" role="alert"></p><div class="bt" style="justify-content:space-between"><button type="button" class="lnk" id="wzno">${manual ? 'Cancelar' : 'Não uso cartão de crédito'}</button><button class="btn pri" id="dok" ${sel.length ? '' : 'disabled'}>Continuar</button></div></form>`;
    } else {
      dlg.innerHTML = `<form id="wzf"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(22px*var(--fz))">Fechamento e vencimento</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 12px;font-size:calc(15px*var(--fz))">Os dois dias aparecem na fatura ou no app do banco. Se não souber agora, deixe assim e ajuste depois.</p>
<div class="wzd"><div class="wr wh"><span></span><span>Nome</span><span>Fecha dia</span><span>Vence dia</span></div>${sel.map((k, i) => { const b = BANCOS.find(x => x[0] === k), nm = k === 'outro' ? extra : b[1]; return `<div class="wr" data-k="${k}">${bkIcon(b)}<input aria-label="Nome do cartão ${i + 1}" data-c="nome" value="${esc(nm)}" maxlength="30"><input aria-label="Dia de fechamento de ${esc(nm)}" data-c="fecha" inputmode="numeric" value="3"><input aria-label="Dia de vencimento de ${esc(nm)}" data-c="vence" inputmode="numeric" value="10"></div>`; }).join('')}</div>
<p class="err" id="derr" role="alert"></p><div class="bt" style="justify-content:space-between"><button type="button" class="btn" id="wzv">Voltar</button><button class="btn pri" id="dok">Concluir</button></div></form>`;
    }
    $('#dx').onclick = () => dlg.close();
    const f = $('#wzf');
    if (passo === 1) {
      f.querySelector('.bkg').onclick = e => { const b = e.target.closest('button[data-b]'); if (!b || b.disabled) return; const k = b.dataset.b; sel = sel.includes(k) ? sel.filter(x => x !== k) : [...sel, k]; const y = dlg.scrollTop; extra = ($('#wzon') || {}).value || extra; draw1(); dlg.scrollTop = y; const nb = $(`#wzf button[data-b="${k}"]`); if (nb) nb.focus(); };
      $('#wzno').onclick = async () => { if (manual) return dlg.close(); try { await merge(R.cfg(), {onb: true, cards: {}, ui: {tour: 1}}); } catch (x) { $('#derr').textContent = failMsg(x); return; } S.wz = 1; dlg.close(); tourLater(); };
      f.onsubmit = e => { e.preventDefault(); extra = ($('#wzon') || {}).value || ''; if (sel.includes('outro') && !extra.trim()) { $('#derr').textContent = 'Escreva o nome do outro banco.'; return; } passo = 2; draw1(); };
    } else {
      $('#wzv').onclick = () => { passo = 1; draw1(); };
      f.onsubmit = async e => {
        e.preventDefault(); const rows = [...f.querySelectorAll('.wr[data-k]')], used = new Set(Object.keys(C)), novo = {}; let ord = Object.keys(C).length;
        for (const r of rows) {
          const g = c => r.querySelector(`[data-c="${c}"]`).value.trim(), nome = g('nome'), fe = +g('fecha'), ve = +g('vence');
          if (!nome) { $('#derr').textContent = 'Dê um nome a cada cartão.'; return; }
          if (![fe, ve].every(d => Number.isInteger(d) && d >= 1 && d <= 31)) { $('#derr').textContent = `Em ${nome}, os dias precisam ficar entre 1 e 31.`; return; }
          novo[novaChave(r.dataset.k, used)] = {nome, banco: r.dataset.k, fecha: fe, vence: ve, limite: 0, ord: ++ord};
        }
        const b = $('#dok'); b.disabled = true;
        try { const temCfg = !!S.cfg; await merge(R.cfg(), temCfg && S.cfg.cards && Object.keys(S.cfg.cards).length ? {onb: true, cards: novo} : {onb: true, cards: novo, ...(temCfg ? {} : {ui: {tour: 1}})}); }
        catch (x) { $('#derr').textContent = failMsg(x); b.disabled = false; return; }
        S.wz = 1; dlg.close(); toast(`Cartões cadastrados: ${Object.values(novo).map(c => c.nome).join(', ')}.`); if (!manual) tourLater();
      };
    }
  };
  draw1(); openDlg();
}
function maybeWizard() {
  if (S.wz || AU.st !== 'ok' || dlg.open || !S.ready.has('cfg') || S.cfg || !can()) return;
  S.wz = 1; setTimeout(() => { if (!S.cfg && AU.st === 'ok' && !dlg.open) dWizard(false); }, 400);
}

/* ---------- tutorial de cada página ---------- */
const TOUR = {
  inicio: [['#mes', 'Escolha o mês', 'Tudo na tela acompanha o mês escolhido aqui. Use as setas para ir e voltar.'], ['#kpis', 'Resumo do mês', 'Quanto entrou, quanto saiu e quanto sobrou. As faturas de cartão contam no mês em que vencem.'], ['.panel:has(#chw)', 'Mês a mês', 'Compare receitas e despesas dos últimos meses e veja se está sobrando ou faltando.'], ['.panel:has(#cats)', 'Para onde vai o dinheiro', 'Suas despesas por categoria, da maior para a menor.'], ['.panel:has(#venc)', 'O que vence', 'As próximas contas e faturas, em ordem de data.'], ['#novo', 'Lançar', 'Este botão registra uma despesa ou receita. Em cada página ele lança o que faz sentido ali.']],
  receitas: [['#rk', 'Resumo das receitas', 'O total que entra no mês e de onde ele vem.'], ['.panel:has(#rtab)', 'Suas receitas', 'Cada entrada do mês. Use Editar para corrigir ou Excluir para apagar.'], ['#novo', 'Nova receita', 'Salário, 13º, PLR, restituição, vendas: tudo entra por aqui.']],
  despesas: [['#dk', 'Resumo das despesas', 'O que sai no mês, quanto é de cartão, quanto sai da conta e quanto ainda falta pagar.'], ['#dsort', 'Ordenar', 'Organize por vencimento, valor ou nome. Também dá para clicar no título das colunas.'], ['.panel:has(#dtab)', 'Contas do mês', 'Cada cartão aparece numa linha só, com o total da fatura. Clique nela para ver as compras.'], ['#novo', 'Nova despesa', 'Registre um gasto. Se for no cartão, ele vai para a fatura certa sozinho.']],
  cartoes: [['#ck', 'Seus cartões', 'O total das faturas do mês e quanto do limite já foi usado.'], ['#cards .cd', 'A fatura', 'Valor, fechamento, vencimento e as compras da fatura. Marque como paga quando pagar.'], ['#cards .pxw', 'Próximas faturas', 'Clique num mês para ver a fatura dele sem sair do mês principal.'], ['#ncard', 'Novo cartão', 'Cadastre outro cartão escolhendo o banco, o dia de fechamento e o de vencimento.']],
  parcelas: [['#pk', 'Parcelamentos', 'Quanto falta pagar e quando você fica livre das parcelas.'], ['.panel:has(#p12)', 'Próximos 12 meses', 'Quanto das próximas faturas já está comprometido com parcelas.'], ['.srt:has(#psort)', 'Ordenar', 'Organize por valor, data da compra ou fim das parcelas.'], ['#pcards .panel', 'Por cartão', 'As compras parceladas de cada cartão. Clique na data para corrigir a data da compra.'], ['#novo', 'Nova compra parcelada', 'Se a compra já começou, escolha “Já estou pagando” e informe a data da compra.']],
  fixos: [['#fk', 'Assinaturas', 'Quanto vai por mês e por ano em streaming, nuvem e aplicativos.'], ['.panel:has(#fc)', 'Suas assinaturas', 'Cada uma entra sozinha todo mês. Use Editar para mudar o valor e “Pular mês” quando um mês não for cobrado.'], ['#novo', 'Nova assinatura', 'Cadastre uma assinatura nova. Salário e outras contas fixas ficam em Receitas e Despesas, com “Repetir todo mês”.']],
  orcamento: [['#okp', 'Orçamento', 'Quanto você planejou gastar e quanto já gastou no mês.'], ['#orc', 'Limites por categoria', 'A barra mostra quanto do limite já foi usado. Ela fica laranja perto do limite e vermelha quando passa.'], ['#novo', 'Novo limite', 'Defina quanto quer gastar por mês numa categoria.']],
  metas: [['#mk', 'Metas', 'Quanto você já guardou para seus objetivos.'], ['#metasl', 'Seus objetivos', 'Cada meta mostra quanto falta e quanto guardar por mês para chegar na data.'], ['#novo', 'Nova meta', 'Crie uma meta, como reserva de emergência ou viagem.']],
  investimentos: [['#crip', 'Cripto ao vivo', 'Bitcoin, Ethereum e Solana em reais, atualizados a cada minuto.'], ['#merc', 'Mercado hoje', 'Ibovespa, IFIX e Nasdaq, e logo abaixo as ações que você quer acompanhar. Os dados da B3 vêm da brapi e a Nasdaq vem da busca na web.'], ['#ikpis', 'Sua carteira', 'Quanto você investiu, quanto vale hoje e o resultado.'], ['.panel:has(#ptab)', 'Posições', 'Cada ativo com preço médio, cotação e resultado. Use Compra e Venda para registrar.']],
  insights: [['#ins', 'Insights', 'Leituras simples do seu mês: o que está bom e o que pede atenção.']],
  config: [['#cfnav', 'Assuntos', 'Escolha o que quer ajustar: conta, segurança, aparência, menu, cartões e categorias.'], ['#cfbody', 'Ajustes', 'Cada ajuste tem uma explicação curta e é salvo na hora.'], ['#ajuda', 'Tutorial', 'Este botão mostra o tutorial da página aberta sempre que precisar.']]
};
const TR = {v: null, i: 0, steps: [], back: null}, tried = new Set();
const visivel = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
function tourStart(v, auto) {
  const L = (TOUR[v] || []).filter(([s]) => visivel(document.querySelector(s)));
  if (!L.length) { if (!auto) toast('Esta página ainda não tem tutorial.'); return; }
  drawer(false); TR.v = v; TR.i = 0; TR.steps = L; TR.back = document.activeElement; $('#tour').hidden = false; tourShow();
}
function tourShow() {
  const st = TR.steps[TR.i]; if (!st) return tourEnd(true);
  const el = document.querySelector(st[0]); if (!visivel(el)) { TR.steps.splice(TR.i, 1); return tourShow(); }
  const r0 = el.getBoundingClientRect(); if (r0.top < 70 || r0.bottom > innerHeight - 20) el.scrollIntoView({block: r0.height > innerHeight * 0.6 ? 'start' : 'center'});
  $('#tst').textContent = `Passo ${TR.i + 1} de ${TR.steps.length}`; $('#tbt').textContent = st[1]; $('#ttx').textContent = st[2];
  $('#tour [data-t="ant"]').hidden = TR.i === 0; $('#tour [data-t="prox"]').textContent = TR.i === TR.steps.length - 1 ? 'Concluir' : 'Próximo';
  requestAnimationFrame(() => {
    const r = el.getBoundingClientRect(), p = 6, top = Math.max(4, r.top - p), bot = Math.min(innerHeight - 4, r.bottom + p), sp = $('#tour .tsp'), bx = $('#tour .tbx');
    Object.assign(sp.style, {top: top + 'px', left: Math.max(4, r.left - p) + 'px', width: Math.min(innerWidth - 8, r.width + 2 * p) + 'px', height: Math.max(20, bot - top) + 'px'});
    const bw = bx.offsetWidth, bh = bx.offsetHeight, left = Math.min(Math.max(12, r.left), innerWidth - bw - 12);
    let y = bot + 12; if (y + bh > innerHeight - 12) y = top - bh - 12; if (y < 12) y = innerHeight - bh - 12;
    Object.assign(bx.style, {top: y + 'px', left: left + 'px'});
    $('#tour [data-t="prox"]').focus({preventScroll: true});
  });
}
function tourEnd(visto) {
  $('#tour').hidden = true; const v = TR.v; TR.v = null;
  if (visto && v && !ui().vistos[v]) saveUI({vistos: {...ui().vistos, [v]: 1}});
  if (TR.back && TR.back.isConnected && TR.back.focus) TR.back.focus({preventScroll: true});
}
function tourLater() { setTimeout(maybeTour, 700); }
function maybeTour() {
  const v = view(), u = ui();
  if (!u.tour || u.vistos[v] || TR.v || AU.st !== 'ok' || dlg.open || tried.has(v) || S.ready.size < 7 || !S.cfg) return;
  tried.add(v); setTimeout(() => { if (view() === v && !TR.v && !dlg.open && AU.st === 'ok') tourStart(v, true); }, 500);
}
$('#tour').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const t = b.dataset.t; if (t === 'sair') return tourEnd(true); if (t === 'ant') { TR.i = Math.max(0, TR.i - 1); return tourShow(); } TR.i++; tourShow(); });
$('#tour').addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); return tourEnd(true); }
  if (e.key === 'Tab') { const f = [...$$('#tour button')].filter(b => !b.hidden); const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
});
addEventListener('resize', () => { if (TR.v) tourShow(); });

/* ---------- arrastar para ordenar (ordem do menu) ---------- */
function dragList(ol, done) {
  let st = null;
  const fim = () => { if (!st) return; const {li, ph} = st; st = null; ph.replaceWith(li); li.removeAttribute('style'); li.classList.remove('drag'); document.documentElement.classList.remove('dragging'); done([...ol.children].map(x => x.dataset.v), li.dataset.v); };
  ol.addEventListener('pointerdown', e => {
    const g = e.target.closest('.grip'); if (!g || e.button > 0) return; e.preventDefault();
    const li = g.closest('li'), r = li.getBoundingClientRect(), ph = document.createElement('li');
    ph.className = 'drop'; ph.style.height = r.height + 'px'; ph.setAttribute('aria-hidden', 'true');
    st = {li, ph, dy: e.clientY - r.top}; g.setPointerCapture(e.pointerId);
    li.after(ph); li.classList.add('drag'); Object.assign(li.style, {position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', zIndex: 60});
    document.documentElement.classList.add('dragging');
  });
  ol.addEventListener('pointermove', e => {
    if (!st) return; st.li.style.top = (e.clientY - st.dy) + 'px';
    if (e.clientY < 80) scrollBy(0, -10); else if (e.clientY > innerHeight - 50) scrollBy(0, 10);
    for (const s of [...ol.children]) { if (s === st.li || s === st.ph) continue; const b = s.getBoundingClientRect(); if (e.clientY < b.top + b.height / 2) { if (s.previousElementSibling !== st.ph) s.before(st.ph); return; } }
    if (ol.lastElementChild !== st.ph) ol.append(st.ph);
  });
  ol.addEventListener('pointerup', fim); ol.addEventListener('pointercancel', fim);
  ol.addEventListener('keydown', e => {
    const g = e.target.closest('.grip'), d = {ArrowUp: -1, ArrowDown: 1}[e.key]; if (!g || !d) return; e.preventDefault();
    const li = g.closest('li'), o = [...ol.children], i = o.indexOf(li), j = i + d; if (j < 0 || j >= o.length) return;
    if (d < 0) o[j].before(li); else o[j].after(li); g.focus(); done([...ol.children].map(x => x.dataset.v), li.dataset.v, true);
  });
}
dragList($('#cford'), (ord, v, kb) => {
  const n = ord.indexOf(v) + 1; $('#cford-live').textContent = `${NAVI[v][1]} na posição ${n} de ${ord.length}.`;
  S.ordFoco = kb ? v : null; saveUI({ord});
});

/* ---------- configurações: seções ---------- */
function rConfigSec() {
  const sec = S.cfs || load('cfs') || 'conta';
  for (const b of $$('#cfnav button')) b.setAttribute('aria-current', b.dataset.sec === sec);
  for (const p of $$('#cfbody .cfs')) p.hidden = p.dataset.sec !== sec;
}

/* ---------- importar arquivo (CSV de fatura ou extrato), sempre com a opção de lançar à mão ---------- */
function csvRows(txt) {
  const first = txt.split(/\r?\n/).find(l => l.trim()) || '', del = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : (first.includes('\t') ? '\t' : ',');
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const ch = txt[i];
    if (q) { if (ch === '"' && txt[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === del) { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; row.push(cur); if (row.some(c => c.trim())) rows.push(row.map(c => c.trim())); row = []; cur = ''; } else cur += ch;
  }
  row.push(cur); if (row.some(c => c.trim())) rows.push(row.map(c => c.trim()));
  return rows;
}
function csvValor(s) {
  s = String(s || '').replace(/R\$|\s|\u00a0/g, ''); if (!s) return NaN;
  const neg = /^-|^\(.*\)$|-$/.test(s) || /^−/.test(s); s = s.replace(/[()−+-]/g, '');
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const v = parseFloat(s); return Number.isFinite(v) ? (neg ? -v : v) : NaN;
}
function csvData(s) {
  s = String(s || '').trim(); let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[1]}-${m[2]}-${m[3]}` : '';
}
const PARC_RE = /(?:parc(?:ela)?\.?\s*)?(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})\b/i;
function csvParcela(col, desc) {
  let m = String(col || '').match(/(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i);
  if (!m) { const d = String(desc || ''); m = d.match(/parc(?:ela)?\.?\s*(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})/i) || d.match(/(\d{2})de(\d{2})\b/i) || d.match(/\s-\s(\d{1,2})\/(\d{1,2})\s*$/); }
  if (!m) return null; const k = +m[1], n = +m[2]; return n >= 2 && n <= 48 && k >= 1 && k <= n ? {k, n} : null;
}
function csvDesc(d) {
  d = String(d || '').replace(/\s*-?\s*parc(?:ela)?\.?\s*\d{1,2}\s*(?:\/|de)\s*\d{1,2}/i, '').replace(/\*?\d{2}de\d{2}\b/i, '').replace(/\s+/g, ' ').replace(/\s*-\s*$/, '').trim();
  if (d && d === d.toUpperCase() && /[A-Z]/.test(d)) d = d.toLowerCase().replace(/(^|[\s*/.-])([a-zà-ú])/g, (a, b, c) => b + c.toUpperCase()).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, w => w.toLowerCase());
  return d.slice(0, 80) || 'Sem descrição';
}
const CATK = [[/posto|shell|ipiranga|combust|estacion|ped[aá]gio|sem ?parar|veloe|conectcar/i, 'Carro'], [/\buber\b|99 ?(app|pop|taxi)|metr[oô]|bilhete|cabify/i, 'Transporte'], [/ifood|rappi|restaur|lanchon|padaria|burger|pizza|mc ?donald|outback|coco bambu|starbucks|cafe|caf[eé]/i, 'Restaurantes e delivery'], [/supermerc|mercado(?! ?(livre|pago))|carrefour|p[aã]o de a[cç]|assa[ií]|atacad|hortifruti|extra hiper/i, 'Mercado'], [/farm|drogaria|droga ?raia|drogasil|pague menos/i, 'Farmácia'], [/netflix|spotify|disney|hbo|\bmax\b|prime video|apple\.com|icloud|youtube|deezer|chatgpt|openai|anthropic|claude|paramount|globoplay/i, 'Assinaturas'], [/academia|smart ?fit|bluefit|gympass|wellhub|panobianco/i, 'Academia e esporte'], [/centauro|netshoes|decathlon|asics|nike|adidas|olympikus|mizuno|esportes/i, 'Corrida'], [/renner|riachuelo|c ?& ?a\b|zara|shein|hering|marisa/i, 'Roupas e calçados'], [/magalu|magazine|kabum|americanas|mercado ?livre|amazon|shopee|aliexpress|casas bahia|ponto frio/i, 'Compras'], [/\bclaro\b|\bvivo\b|\btim\b|internet|telefon/i, 'Celular e internet'], [/seguro|generali|sulam[eé]rica|mapfre|bradesco aut/i, 'Seguros'], [/\biof\b|anuidade|tarifa|juros|multa/i, 'Impostos e taxas'], [/hotel|airbnb|booking|latam|\bgol\b|decolar|123 ?milhas/i, 'Viagens'], [/petz|cobasi|\bpet\b/i, 'Pets'], [/escola|faculdade|curso|udemy|alura|universidade/i, 'Educação'], [/hospital|cl[ií]nica|laborat|m[eé]dic|dentista|unimed|amil/i, 'Saúde']];
const CATRK = [[/sal[aá]rio|folha|proventos/i, 'Salário'], [/rendimento|juros|cdb|tesouro/i, 'Rendimentos'], [/dividend|jcp/i, 'Dividendos e juros'], [/reembolso|estorno/i, 'Reembolso']];
function catGuess(desc, t) { const L = cats(t), hit = (t === 'r' ? CATRK : CATK).find(([re, c]) => re.test(desc) && L.includes(c)); return hit ? hit[1] : t === 'r' ? (L.includes('Outras receitas') ? 'Outras receitas' : L[0]) : (L.includes('Outras despesas') ? 'Outras despesas' : L[0]); }
function lerArquivo(txt, dest, M) {
  const rows = csvRows(txt); if (rows.length < 2) throw {msg: 'O arquivo não tem linhas de lançamento.'};
  const hi = rows.findIndex(r => r.some(c => /data|date/i.test(c)) && r.some(c => /valor|amount|value|d[eé]bito|cr[eé]dito/i.test(c)));
  if (hi < 0) throw {msg: 'Não encontrei as colunas de data e valor. O arquivo precisa ser um CSV exportado do banco.'};
  const H = rows[hi].map(c => normT(c)), col = re => H.findIndex(h => re.test(h));
  const cD = col(/^data|^date/), cDe = [/estabelecimento/, /descri/, /^title|titulo/, /historico/, /lancamento/, /memo|detalhe/].map(col).find(i => i >= 0) ?? -1, cV = col(/^valor|amount|^value/), cP = col(/parcela/), cDeb = col(/debito/), cCre = col(/credito/);
  if (cD < 0 || (cV < 0 && cDeb < 0 && cCre < 0)) throw {msg: 'Não encontrei as colunas de data e valor.'};
  const C = cards(), card = C[dest], out = [], fat = card ? ((mm(M).fat[dest] || {}).items || []) : [], usados = new Set();
  for (const r of rows.slice(hi + 1)) {
    const d = csvData(r[cD]); if (!d) continue;
    const raw = r[cDe >= 0 ? cDe : 1] || '', v0 = cV >= 0 ? csvValor(r[cV]) : (csvValor(r[cCre]) || 0) - (csvValor(r[cDeb]) || 0); if (!Number.isFinite(v0) || !v0) continue;
    const p = csvParcela(cP >= 0 ? r[cP] : '', raw), desc = csvDesc(raw), x = {d, desc, raw, n: p ? p.n : 1, k: p ? p.k : 1};
    if (card) {
      if (v0 < 0) { x.tipo = 'fora'; x.v = -v0; x.motivo = /pagamento/i.test(raw) ? 'pagamento da fatura' : 'estorno ou crédito'; out.push(x); continue; }
      x.t = 'd'; x.v = r2(v0); x.cat = catGuess(raw, 'd');
      const parc = p ? `${p.k}/${p.n}` : null, dup = fat.filter(y => !usados.has(y) && Math.abs(y.val - x.v) <= 0.02 && (parc ? y.parc === parc : !y.parc)).sort((a, b) => Math.abs(a.val - x.v) - Math.abs(b.val - x.v))[0]; if (dup) usados.add(dup);
      x.tipo = dup ? 'dup' : 'novo'; if (dup) x.motivo = `já está como “${dup.desc}”`;
    } else {
      x.t = v0 < 0 ? 'd' : 'r'; x.v = r2(Math.abs(v0)); x.n = 1; x.k = 1; x.cat = catGuess(raw, x.t);
      const dup = logOf(mOf(d)).find(y => y.t === x.t && !C[y.pg] && Math.abs(y.v - x.v) <= 0.02 && Math.abs(Date.parse(y.d) - Date.parse(d)) <= 864e5 * 2);
      x.tipo = dup ? 'dup' : 'novo'; if (dup) x.motivo = `já está como “${dup.desc}”`;
    }
    out.push(x);
  }
  if (!out.length) throw {msg: 'Não encontrei lançamentos com data e valor no arquivo.'};
  return out;
}
dlg.addEventListener('close', () => dlg.classList.remove('wide'));
function dImpArq(pre = {}) {
  const C = cards(), ks = Object.keys(C);
  let dest = pre.pg && (C[pre.pg] || pre.pg === 'conta') ? pre.pg : ks[0] || 'conta', M = S.mes, L = null, nome = '';
  const meses = Array.from({length: 5}, (_, j) => S.mes - 2 + j);
  const draw1 = () => {
    if (!L) {
      dlg.innerHTML = `<form id="imf"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(22px*var(--fz))">Importar ou lançar à mão</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 4px;font-size:calc(15px*var(--fz))">No app ou site do banco, exporte a fatura ou o extrato em CSV e escolha o arquivo aqui. Você confere tudo antes de entrar.</p>
<div class="f"><label for="imd">Para onde vão os lançamentos</label><select id="imd">${ks.map(k => `<option value="${esc(k)}" ${k === dest ? 'selected' : ''}>Fatura do ${esc(C[k].nome)}</option>`).join('')}<option value="conta" ${dest === 'conta' ? 'selected' : ''}>Conta ou Pix (extrato do banco)</option></select></div>
<div class="f" id="imfw" ${C[dest] ? '' : 'hidden'}><label for="imm">Fatura de</label><select id="imm">${meses.map(i => `<option value="${i}" ${i === M ? 'selected' : ''}>${cap1(ml(i))}</option>`).join('')}</select></div>
<div class="f"><label for="imq">Arquivo CSV</label><input type="file" id="imq" accept=".csv,.txt,text/csv"></div>
<p class="hint">PDF ainda não é lido aqui. Se só tiver o PDF, use “Lançar à mão”.</p>
<p class="err" id="derr" role="alert"></p><div class="bt" style="justify-content:space-between"><button type="button" class="btn" id="imman">${ico('plus')}Lançar à mão</button><button class="btn pri" id="dok">Ler arquivo</button></div></form>`;
      $('#imd').onchange = e => { dest = e.target.value; $('#imfw').hidden = !C[dest]; };
      $('#imm').onchange = e => { M = +e.target.value; };
      $('#imman').onclick = () => { dlg.close(); setTimeout(() => dest === 'conta' ? dLanc(null, 'd') : dLanc(null, 'd', {cartao: 1, pg: dest}), 60); };
      $('#imf').onsubmit = async e => {
        e.preventDefault(); const f = $('#imq').files[0]; if (!f) { $('#derr').textContent = 'Escolha o arquivo CSV.'; return; }
        if (/\.pdf$/i.test(f.name)) { $('#derr').textContent = 'PDF ainda não é lido aqui. Exporte em CSV ou use “Lançar à mão”.'; return; }
        try { const buf = await f.arrayBuffer(); let txt = new TextDecoder('utf-8').decode(buf); if (txt.includes('\uFFFD')) txt = new TextDecoder('iso-8859-1').decode(buf); L = lerArquivo(txt, dest, M); nome = f.name; for (const x of L) x.on = x.tipo === 'novo'; draw1(); }
        catch (x) { $('#derr').textContent = x && x.msg ? x.msg : 'Não consegui ler esse arquivo.'; }
      };
    } else {
      const novos = L.filter(x => x.tipo === 'novo').length, dups = L.filter(x => x.tipo === 'dup').length, fora = L.filter(x => x.tipo === 'fora').length, sel = L.filter(x => x.on), tot = r2(sel.reduce((s, x) => s + (x.t === 'r' ? 0 : x.v), 0)), totR = r2(sel.reduce((s, x) => s + (x.t === 'r' ? x.v : 0), 0));
      const opts = t => cats(t).map(c => [c, c]);
      dlg.classList.add('wide'); dlg.innerHTML = `<form id="imf"><div style="display:flex;align-items:center;gap:10px"><h2 style="margin:0 auto 0 0;font-size:calc(22px*var(--fz))">Confira antes de importar</h2><button type="button" class="ib" id="dx" aria-label="Fechar">${ico('x')}</button></div>
<p class="mut" style="margin:6px 0 10px;font-size:calc(15px*var(--fz))"><span translate="no">${esc(nome)}</span> · <span>${C[dest] ? `Fatura do ${esc(C[dest].nome)} de ${ml(M)}` : 'Conta ou Pix (extrato)'}</span><br><span>${novos} ${novos === 1 ? 'lançamento novo.' : 'lançamentos novos.'}</span>${dups ? ` <span>${dups} ${dups === 1 ? 'já estava no sistema e fica desmarcado.' : 'já estavam no sistema e ficam desmarcados.'}</span>` : ''}${fora ? ` <span>${fora} ${fora === 1 ? 'pagamento ou estorno fica de fora.' : 'pagamentos ou estornos ficam de fora.'}</span>` : ''}</p>
<div class="tw" style="max-height:52vh;overflow:auto"><table class="stack imt"><thead><tr><th><span class="sr">Importar</span></th><th>Data</th><th>Descrição</th><th>Categoria</th><th class="num">Valor</th></tr></thead><tbody>${L.map((x, i) => x.tipo === 'fora' ? `<tr class="off"><td></td><td>${dmy(x.d)}</td><td>${esc(x.desc)}<br><small class="mut">${esc(x.motivo)}</small></td><td>—</td><td class="num">${money(x.v)}</td></tr>` : `<tr class="${x.on ? '' : 'off'}"><td><input type="checkbox" data-i="${i}" ${x.on ? 'checked' : ''} aria-label="Importar ${esc(x.desc)}"></td><td>${dmy(x.d)}</td><td>${esc(x.desc)}${x.n > 1 ? ` <span class="tag">${x.k}/${x.n}</span>` : ''}${x.t === 'r' ? ' <span class="tag">receita</span>' : ''}${x.motivo ? `<br><small class="mut">${esc(x.motivo)}</small>` : ''}</td><td><select data-c="${i}" aria-label="Categoria de ${esc(x.desc)}">${optsHTML(opts(x.t), x.cat)}</select></td><td class="num ${x.t === 'r' ? 'pos' : ''}">${money(x.v)}</td></tr>`).join('')}</tbody></table></div>
<p style="margin-top:10px;font-size:calc(15px*var(--fz))"><span>${sel.length} ${sel.length === 1 ? 'lançamento marcado.' : 'lançamentos marcados.'}</span>${tot ? ` <span>Despesas: ${money(tot)}.</span>` : ''}${totR ? ` <span>Receitas: ${money(totR)}.</span>` : ''}</p>
<p class="err" id="derr" role="alert"></p><div class="bt" style="justify-content:space-between"><button type="button" class="btn" id="imv">Voltar</button><button class="btn pri" id="dok" ${sel.length ? '' : 'disabled'}>Importar ${sel.length}</button></div></form>`;
      $('#imv').onclick = () => { L = null; draw1(); };
      $('#imf').onchange = e => { const c = e.target.closest('[data-i]'), s = e.target.closest('[data-c]'); if (c) { L[+c.dataset.i].on = c.checked; const y = dlg.scrollTop, t = dlg.querySelector('.tw').scrollTop; draw1(); dlg.scrollTop = y; dlg.querySelector('.tw').scrollTop = t; const n = $(`#imf [data-i="${c.dataset.i}"]`); if (n) n.focus(); } if (s) L[+s.dataset.c].cat = s.value; };
      $('#imf').onsubmit = async e => {
        e.preventDefault(); const b = $('#dok'); b.disabled = true; b.textContent = 'Importando…';
        const card = C[dest], feitos = [];
        try {
          for (const x of L.filter(y => y.on && y.tipo !== 'fora')) {
            let d = x.d, est = null, p0 = null;
            if (card) { const f = M - (x.k - 1); if (dueOf(x.d, card) !== f) { d = estData(f, card); est = 1; } if (x.k > 1) p0 = x.k; }
            const en = {id: nid(), t: x.t, desc: x.desc, v: r2(x.v * x.n), d, cat: x.cat, pg: card ? dest : 'conta', n: x.n, p0, est, c: Date.now()};
            await putEntry(en); feitos.push(en);
          }
        } catch (x) { $('#derr').textContent = failMsg(x); b.disabled = false; b.textContent = 'Tentar de novo'; if (!feitos.length) return; }
        dlg.close(); toast(`${feitos.length} ${feitos.length === 1 ? 'lançamento importado' : 'lançamentos importados'}.`, async () => { for (const en of feitos) await merge(R.col('lanc').doc(en.d.slice(0, 7)), {items: {[en.id]: null}}); });
      };
    }
    $('#dx').onclick = () => dlg.close();
  };
  draw1(); openDlg();
}

/* logo do cartão: a imagem escolhida vira um PNG pequeno guardado junto com o cartão */
async function logoArq(f) {
  if (!f || !/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(f.type)) throw {msg: 'Escolha uma imagem PNG, JPG, WebP ou SVG.'};
  if (f.size > 5e6) throw {msg: 'A imagem passa de 5 MB. Escolha uma menor.'};
  const url = URL.createObjectURL(f);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no({msg: 'Não consegui abrir essa imagem.'}); i.src = url; });
    const W = 132, H = 90, w0 = im.naturalWidth || W, h0 = im.naturalHeight || H, sc = Math.min(W / w0, H / h0, 4), w = Math.max(1, Math.round(w0 * sc)), h = Math.max(1, Math.round(h0 * sc));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h);
    let out = cv.toDataURL('image/png'); if (out.length > 60000) out = cv.toDataURL('image/webp', .9);
    if (out.length > 90000) throw {msg: 'A imagem ficou grande demais. Tente um arquivo mais simples.'};
    return out;
  } finally { URL.revokeObjectURL(url); }
}
function pedirLogo(k) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
  inp.onchange = async () => { const c = cards()[k]; if (!c) return; try { const logo = await logoArq(inp.files[0]); const antes = c.logo || null; await saveCards({[k]: {...c, logo}}); toast(`Logo do ${c.nome} aplicado.`, () => saveCards({[k]: {...cards()[k], logo: antes}})); } catch (x) { toast(x && x.msg ? x.msg : failMsg(x)); } };
  inp.click();
}

/* ---------- iniciais e foto da conta (topo do menu e Configurações) ---------- */
const iniciais = n => { const w = String(n || '').trim().split(/\s+/).filter(x => x && !/^(d[aeo]s?|e)$/i.test(x)); if (!w.length) return '?'; return ((w[0][0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
const fotoOk = f => typeof f === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f) && f.length < 120000;
const avHTML = a => a && fotoOk(a.foto) ? `<img src="${a.foto}" alt="">` : esc(a ? iniciais(a.nome) : 'R$');
let logoKey = null;
function logoSync() {
  const a = AU.st === 'ok' || AU.st === 'lock' ? contaAt() : null, k = a ? a.id + '|' + a.nome + '|' + (a.foto || '').length : '';
  if (k === logoKey) return; logoKey = k;
  const el = $('#side .logo'); el.innerHTML = avHTML(a); el.title = a ? a.nome : '';
}
async function fotoArq(f) {
  if (!f || !/^image\/(png|jpeg|webp|gif|heic|heif)$/.test(f.type)) throw {msg: 'Escolha uma foto em JPG, PNG ou WebP.'};
  if (f.size > 15e6) throw {msg: 'A foto passa de 15 MB. Escolha uma menor.'};
  const url = URL.createObjectURL(f);
  try {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no({msg: 'Não consegui abrir essa foto.'}); i.src = url; });
    const S0 = Math.min(im.naturalWidth, im.naturalHeight), N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, (im.naturalWidth - S0) / 2, (im.naturalHeight - S0) / 2, S0, S0, 0, 0, N, N);
    let out = cv.toDataURL('image/jpeg', .85); if (out.length > 60000) out = cv.toDataURL('image/jpeg', .6);
    return out;
  } finally { URL.revokeObjectURL(url); }
}
function pedirFoto() {
  const a = contaAt(); if (!a) return;
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/jpeg,image/png,image/webp';
  inp.onchange = async () => { try { const foto = await fotoArq(inp.files[0]), antes = a.foto || null; await authSave(a.id, {foto}); logoKey = null; draw(); toast('Foto aplicada.', async () => { await authSave(a.id, {foto: antes}); logoKey = null; draw(); }); } catch (x) { toast(x && x.msg ? x.msg : failMsg(x)); } };
  inp.click();
}
async function tirarFoto() {
  const a = contaAt(); if (!a || !a.foto) return; const antes = a.foto;
  try { await authSave(a.id, {foto: null}); logoKey = null; draw(); toast('Foto removida.', async () => { await authSave(a.id, {foto: antes}); logoKey = null; draw(); }); } catch (x) { toast(failMsg(x)); }
}
