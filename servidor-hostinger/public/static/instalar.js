(() => {
  'use strict';
  const {$, api, enviar} = window.CF;
  const f = $('#f');
  f.addEventListener('submit', e => { e.preventDefault(); enviar(f, async () => {
    const v = k => $('#' + k).value;
    if (!v('codigo').trim()) throw {msg: 'Preencha o código de instalação.'};
    if (!v('nome').trim()) throw {msg: 'Preencha seu nome.'};
    if (!/^[a-z0-9._-]{3,30}$/.test(v('usuario').trim().toLowerCase())) throw {msg: 'O usuário precisa ter de 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado.'};
    if (v('senha').length < 12) throw {msg: 'A senha precisa ter pelo menos 12 caracteres.'};
    if (v('senha') !== v('senha2')) throw {msg: 'As duas senhas não são iguais.'};
    await api('POST', '/api/instalar', {codigo: v('codigo').trim(), nome: v('nome'), usuario: v('usuario'), email: v('email'), senha: v('senha')});
    location.replace('/conta#2fa');
  }); });
})();
