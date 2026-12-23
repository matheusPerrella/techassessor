/* Funções comuns das telas de entrada, conta e administração. Nada aqui monta HTML a partir de texto do usuário. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const csrf = () => (document.cookie.match(/(?:^|;\s*)__Host-csrf=([^;]+)/) || [])[1] || '';
  async function api(metodo, url, corpo) {
    let r;
    try {
      r = await fetch(url, {method: metodo, credentials: 'same-origin', cache: 'no-store', headers: {'content-type': 'application/json', 'x-csrf-token': csrf()}, body: corpo === undefined ? undefined : JSON.stringify(corpo)});
    } catch { throw {msg: 'Sem conexão com o servidor. Verifique a internet e tente de novo.'}; }
    let j = null; try { j = await r.json(); } catch {}
    if (!r.ok) throw {...(j || {}), status: r.status, msg: (j && j.msg) || 'Não foi possível concluir agora. Tente de novo.'};
    return j;
  }
  // cria elementos com texto seguro (textContent), nunca innerHTML
  function h(tag, attrs, ...filhos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const f of filhos.flat()) if (f != null && f !== false) el.append(f instanceof Node ? f : document.createTextNode(String(f)));
    return el;
  }
  const quando = iso => { if (!iso) return '—'; const d = new Date(iso); return isNaN(d) ? '—' : d.toLocaleString('pt-BR', {dateStyle: 'short', timeStyle: 'short'}); };
  function erro(form, msg) { const e = form.querySelector('.err'); if (e) e.textContent = msg || ''; }
  async function enviar(form, fn) {
    const b = form.querySelector('button[type=submit], .btn.pri'), t = b ? b.textContent : '';
    erro(form, '');
    if (b) { b.disabled = true; b.textContent = 'Aguarde…'; }
    try { return await fn(); }
    catch (e) { erro(form, (e && e.msg) || 'Algo deu errado. Tente de novo.'); return undefined; }
    finally { if (b && b.isConnected) { b.disabled = false; b.textContent = t; } }
  }
  function toast(msg) {
    let t = $('.toast'); if (!t) { t = h('div', {class: 'toast', role: 'status'}); document.body.append(t); }
    t.textContent = msg; t.hidden = false; clearTimeout(t._tm); t._tm = setTimeout(() => { t.hidden = true; }, 4500);
  }
  function baixar(nome, conteudo, tipo = 'application/json') {
    const u = URL.createObjectURL(new Blob([conteudo], {type: tipo})), a = h('a', {href: u, download: nome});
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  // mostrar a senha digitada e aviso de Caps Lock
  document.addEventListener('click', e => {
    const b = e.target.closest('.pwv'); if (!b) return;
    const i = b.parentNode.querySelector('input'), show = i.type === 'password';
    i.type = show ? 'text' : 'password'; b.textContent = show ? 'Ocultar' : 'Ver'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Ocultar senha' : 'Mostrar senha'); i.focus();
  });
  document.addEventListener('keyup', e => {
    const i = e.target; if (!(i instanceof HTMLInputElement) || !i.closest('.pw') || typeof e.getModifierState !== 'function') return;
    const f = i.closest('.f'); let m = f.querySelector('.caps');
    if (!m) { m = h('p', {class: 'caps', role: 'status'}); f.append(m); }
    const on = e.getModifierState('CapsLock'); m.textContent = on ? '⇪ Caps Lock está ligado' : ''; m.hidden = !on;
  });
  window.CF = {$, $$, api, h, quando, erro, enviar, toast, baixar};
})();
