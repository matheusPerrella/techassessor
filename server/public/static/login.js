(() => {
  'use strict';
  const {$, api, enviar} = window.CF;
  const fE = $('#f-entrar'), f2 = $('#f-2fa'), aviso = m => { const a = $('#aviso'); a.textContent = m; a.hidden = !m; };
  const ir = p => location.replace(p === '2fa' ? '/login' : p === 'config2fa' ? '/conta#2fa' : '/app');
  const passo2 = () => { fE.hidden = true; f2.hidden = false; $('#links').hidden = true; $('#titulo').textContent = 'Verificação em duas etapas'; $('#sub').textContent = 'Falta só um passo.'; setTimeout(() => $('#codigo').focus(), 30); };
  if (new URLSearchParams(location.search).get('expirou')) aviso('Sua sessão expirou por segurança. Entre de novo.');
  api('GET', '/api/auth/estado').then(e => {
    if (e.cadastro) $('#lk-cad').hidden = false;
    if (e.logado && e.etapa === 'ok') return location.replace('/app');
    if (e.logado && e.etapa === '2fa') return passo2();
    if (e.logado && e.etapa === 'config2fa') return location.replace('/conta#2fa');
    $('#login').focus();
  }).catch(() => {});
  fE.addEventListener('submit', e => { e.preventDefault(); enviar(fE, async () => {
    const login = $('#login').value.trim(), senha = $('#senha').value;
    if (!login || !senha) throw {msg: 'Preencha usuário e senha.'};
    const r = await api('POST', '/api/auth/entrar', {login, senha});
    $('#senha').value = '';
    if (r.proximo === '2fa') passo2(); else ir(r.proximo);
  }); });
  f2.addEventListener('submit', e => { e.preventDefault(); enviar(f2, async () => {
    const codigo = $('#codigo').value.trim();
    if (!codigo) throw {msg: 'Digite o código.'};
    try {
      const r = await api('POST', '/api/auth/2fa', {codigo});
      if (r.codigosRestantes != null) alert(`Você usou um código de recuperação. Restam ${r.codigosRestantes}. Gere códigos novos em "Sua conta" se estiverem acabando.`);
      ir('app');
    } catch (x) { if (x.status === 401 && x.code === 'unauthenticated') { f2.hidden = true; fE.hidden = false; $('#links').hidden = false; aviso(x.msg); return; } throw x; }
  }); });
  $('#voltar').addEventListener('click', async () => { try { await api('POST', '/api/auth/sair', {}); } catch {} location.replace('/login'); });
})();
