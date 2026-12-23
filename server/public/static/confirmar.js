(() => {
  'use strict';
  const {$, api} = window.CF;
  const tok = new URLSearchParams(location.hash.slice(1)).get('t') || '';
  history.replaceState(null, '', location.pathname);
  const res = (ok, m) => { $('#titulo').textContent = ok ? 'E-mail confirmado' : 'Não foi possível confirmar'; $('#sub').textContent = ''; const a = $('#res'); a.className = ok ? 'aviso bom' : 'aviso'; a.textContent = m; a.hidden = false; };
  if (!tok) res(false, 'Este link está incompleto. Abra de novo o link do e-mail.');
  else api('POST', '/api/auth/confirmar', {token: tok}).then(() => res(true, 'Sua conta está ativa. Já pode entrar.'), e => res(false, e.msg));
})();
