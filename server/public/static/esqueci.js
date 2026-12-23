(() => {
  'use strict';
  const {$, api, enviar} = window.CF;
  const f = $('#f');
  f.addEventListener('submit', e => { e.preventDefault(); enviar(f, async () => {
    const email = $('#email').value.trim();
    if (!email) throw {msg: 'Digite o e-mail.'};
    const r = await api('POST', '/api/auth/esqueci', {email});
    f.hidden = true; const p = $('#pronto'); p.textContent = r.msg; p.hidden = false;
  }); });
})();
