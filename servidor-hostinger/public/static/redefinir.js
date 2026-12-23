(() => {
  'use strict';
  const {$, api, enviar} = window.CF;
  // o token vem depois do # (não vai para o servidor no pedido da página nem para logs) e sai da barra de endereço na hora
  const p = new URLSearchParams(location.hash.slice(1)), tok = p.get('t') || '', convite = p.get('convite') === '1';
  history.replaceState(null, '', location.pathname);
  if (convite) { $('#titulo').textContent = 'Criar sua senha'; $('#sub').textContent = 'Bem-vindo! Escolha a senha que você vai usar para entrar.'; }
  const f = $('#f');
  if (!tok) { f.hidden = true; const a = $('#pronto'); a.className = 'aviso'; a.textContent = 'Este link está incompleto. Abra de novo o link do e-mail ou peça outro.'; a.hidden = false; }
  f.addEventListener('submit', e => { e.preventDefault(); enviar(f, async () => {
    const s = $('#senha').value;
    if (s.length < 12) throw {msg: 'A senha precisa ter pelo menos 12 caracteres.'};
    if (s !== $('#senha2').value) throw {msg: 'As duas senhas não são iguais.'};
    await api('POST', '/api/auth/redefinir', {token: tok, senha: s});
    f.hidden = true; const a = $('#pronto'); a.textContent = convite ? 'Senha criada. Agora entre com seu usuário e a senha nova.' : 'Senha trocada. Por segurança, todas as sessões abertas foram encerradas. Entre com a senha nova.'; a.hidden = false;
  }); });
})();
