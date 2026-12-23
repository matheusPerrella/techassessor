(() => {
  'use strict';
  const {$, api, h, quando, enviar, toast, baixar, erro} = window.CF;
  let eu = null;

  // diálogo simples para pedir senha / código
  function pedir({titulo, sub, campos, botao = 'Confirmar'}) {
    const d = $('#dlg'), f = $('#dlg-f'), c = $('#dlg-c');
    $('#dlg-t').textContent = titulo; $('#dlg-s').textContent = sub || ''; $('#dlg-ok').textContent = botao; erro(f, '');
    c.replaceChildren(...campos.map(([k, l, tipo]) => h('div', {class: 'f'}, h('label', {for: 'dlg-' + k}, l),
      tipo === 'password' ? h('div', {class: 'pw'}, h('input', {id: 'dlg-' + k, type: 'password', autocomplete: 'current-password', maxlength: 200}), h('button', {type: 'button', class: 'pwv', 'aria-label': 'Mostrar senha'}, 'Ver'))
        : h('input', {id: 'dlg-' + k, type: 'text', inputmode: tipo === 'num' ? 'numeric' : null, autocomplete: tipo === 'num' ? 'one-time-code' : 'off', maxlength: 40}))));
    return new Promise(ok => {
      const fim = v => { f.onsubmit = null; $('#dlg-x').onclick = null; d.close(); ok(v); };
      $('#dlg-x').onclick = () => fim(null);
      d.oncancel = () => fim(null);
      f.onsubmit = async e => { e.preventDefault(); const v = Object.fromEntries(campos.map(([k]) => [k, $('#dlg-' + k).value])); f._acao = v; fim(v); };
      d.showModal(); const i = c.querySelector('input'); if (i) i.focus();
    });
  }

  function dados() {
    const c = $('#c-dados');
    const fN = h('form', {novalidate: true},
      h('div', {class: 'f'}, h('label', {for: 'd-nome'}, 'Nome'), h('input', {id: 'd-nome', value: eu.nome, maxlength: 60, autocomplete: 'name'})),
      h('div', {class: 'f'}, h('label', {for: 'd-tel'}, 'Telefone (opcional)'), h('input', {id: 'd-tel', value: eu.tel || '', maxlength: 25, autocomplete: 'tel', type: 'tel'})),
      h('p', {class: 'err', role: 'alert'}), h('div', {class: 'bt'}, h('button', {class: 'btn pri', type: 'submit'}, 'Salvar dados')));
    fN.onsubmit = e => { e.preventDefault(); enviar(fN, async () => { await api('PATCH', '/api/conta', {nome: $('#d-nome').value, tel: $('#d-tel').value}); toast('Dados salvos.'); await carregar(); }); };
    const fE = h('form', {novalidate: true},
      h('div', {class: 'f'}, h('label', {for: 'd-email'}, 'E-mail'), h('input', {id: 'd-email', type: 'email', value: eu.email, maxlength: 254, autocomplete: 'email'})),
      h('p', {class: 'hint'}, 'O e-mail é usado para recuperar a senha. Avisamos o e-mail antigo quando ele muda.'),
      h('p', {class: 'err', role: 'alert'}), h('div', {class: 'bt'}, h('button', {class: 'btn', type: 'submit'}, 'Trocar e-mail')));
    fE.onsubmit = async e => { e.preventDefault(); const v = await pedir({titulo: 'Confirme sua senha', sub: 'Para trocar o e-mail, digite sua senha.', campos: [['senha', 'Senha', 'password']]}); if (!v) return; enviar(fE, async () => { await api('POST', '/api/conta/email', {email: $('#d-email').value, senha: v.senha}); toast('E-mail trocado.'); await carregar(); }); };
    c.replaceChildren(h('p', {class: 'sub'}, `Usuário para entrar: ${eu.usuario}`), fN, fE);
  }

  async function doisFatores(forcado) {
    const c = $('#c-2fa');
    if (forcado || !eu.totp) {
      const b = h('button', {class: 'btn pri', type: 'button'}, 'Ativar a verificação em duas etapas');
      b.onclick = async () => {
        let senha;
        if (!forcado) { const v = await pedir({titulo: 'Confirme sua senha', campos: [['senha', 'Senha', 'password']]}); if (!v) return; senha = v.senha; }
        try { mostrarQR(await api('POST', '/api/conta/2fa/iniciar', {senha})); } catch (x) { toast(x.msg); }
      };
      c.replaceChildren(h('p', {class: 'aviso info'}, 'Está desligada. Recomendamos ligar: mesmo que alguém descubra sua senha, não consegue entrar sem o seu celular.'), h('div', {class: 'bt'}, b));
      return;
    }
    const st = await api('GET', '/api/conta/2fa');
    const novos = h('button', {class: 'btn', type: 'button'}, 'Gerar novos códigos de recuperação');
    novos.onclick = async () => { const v = await pedir({titulo: 'Novos códigos de recuperação', sub: 'Os códigos antigos deixam de valer.', campos: [['senha', 'Senha', 'password']]}); if (!v) return; try { const r = await api('POST', '/api/conta/2fa/codigos', {senha: v.senha}); mostrarCodigos(r.codigos); } catch (x) { toast(x.msg); } };
    const des = h('button', {class: 'btn neg', type: 'button', hidden: st.obrigatorio}, 'Desligar');
    des.onclick = async () => { const v = await pedir({titulo: 'Desligar a verificação em duas etapas', sub: 'Sua conta fica protegida só pela senha.', campos: [['senha', 'Senha', 'password'], ['codigo', 'Código do app autenticador', 'num']], botao: 'Desligar'}); if (!v) return; try { await api('POST', '/api/conta/2fa/desativar', v); toast('Verificação em duas etapas desligada.'); await carregar(); } catch (x) { toast(x.msg); } };
    c.replaceChildren(h('p', {}, h('span', {class: 'tag bom'}, 'Ligada'), ' ', `Códigos de recuperação ainda não usados: ${st.codigosLivres} de 10.`),
      st.codigosLivres <= 3 ? h('p', {class: 'aviso'}, 'Restam poucos códigos de recuperação. Gere novos e guarde num lugar seguro.') : '',
      st.obrigatorio ? h('p', {class: 'hint'}, 'Administradores precisam manter a verificação ligada.') : '', h('div', {class: 'bt'}, novos, des));
  }
  function mostrarQR(r) {
    const c = $('#c-2fa');
    const f = h('form', {novalidate: true},
      h('ol', {}, h('li', {}, 'Abra o app autenticador no celular e toque em adicionar conta.'), h('li', {}, 'Aponte a câmera para o código abaixo (ou digite a chave).'), h('li', {}, 'Digite o código de 6 números que aparecer no app.')),
      h('div', {class: 'qr'}, h('img', {src: r.qr, alt: 'Código QR para o app autenticador'}), h('div', {}, h('p', {class: 'hint'}, 'Chave para digitar à mão:'), h('p', {class: 'segredo'}, r.segredo))),
      h('div', {class: 'f'}, h('label', {for: 'q-cod'}, 'Código de 6 números'), h('input', {id: 'q-cod', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 7, class: 'codigo'})),
      h('p', {class: 'err', role: 'alert'}), h('div', {class: 'bt'}, h('button', {class: 'btn pri', type: 'submit'}, 'Confirmar e ativar')));
    f.onsubmit = e => { e.preventDefault(); enviar(f, async () => { const x = await api('POST', '/api/conta/2fa/ativar', {codigo: $('#q-cod').value}); mostrarCodigos(x.codigos, true); }); };
    c.replaceChildren(f); $('#q-cod').focus();
  }
  function mostrarCodigos(codigos, recemAtivado) {
    const c = $('#c-2fa'), ok = h('button', {class: 'btn pri', type: 'button', disabled: true}, 'Continuar'), ck = h('input', {type: 'checkbox', id: 'c-ok'});
    ck.onchange = () => { ok.disabled = !ck.checked; };
    ok.onclick = () => { if (recemAtivado && eu.etapa === 'config2fa') location.replace(eu.papel === 'admin' ? '/admin' : '/app'); else carregar(); };
    const salvar = h('button', {class: 'btn', type: 'button'}, 'Baixar os códigos (.txt)');
    salvar.onclick = () => baixar('codigos-recuperacao-controle-financeiro.txt', `Códigos de recuperação do controle financeiro (${eu.usuario})\nCada código funciona uma vez.\n\n${codigos.join('\n')}\n`, 'text/plain');
    c.replaceChildren(h('p', {class: 'aviso bom'}, recemAtivado ? 'Pronto, a verificação em duas etapas está ligada.' : 'Códigos novos gerados.'),
      h('p', {}, 'Guarde estes códigos de recuperação num lugar seguro. Se perder o celular, cada um deles serve uma vez para entrar. Eles não aparecem de novo.'),
      h('div', {class: 'codigos'}, ...codigos.map(k => h('span', {}, k))), h('div', {class: 'bt'}, salvar),
      h('label', {class: 'ck', for: 'c-ok'}, ck, 'Guardei os códigos num lugar seguro'), h('div', {class: 'bt'}, ok));
  }

  async function sessoes() {
    const {sessoes: L} = await api('GET', '/api/conta/sessoes');
    const nav = ua => { ua = ua || ''; const b = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Navegador'; const s = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : ''; return b + (s ? ' no ' + s : ''); };
    $('#sess').replaceChildren(...L.map(s => {
      const b = h('button', {class: 'btn pq neg', type: 'button'}, s.atual ? 'Sair daqui' : 'Encerrar');
      b.onclick = async () => { try { await api('POST', `/api/conta/sessoes/${s.id}/encerrar`, {}); if (s.atual) location.replace('/login'); else { toast('Sessão encerrada.'); sessoes(); } } catch (x) { toast(x.msg); } };
      return h('li', {}, h('div', {class: 'q'}, h('b', {}, nav(s.navegador)), s.atual ? h('span', {class: 'tag info', style: 'margin-left:8px'}, 'Esta sessão') : '', h('p', {class: 'hint'}, `IP ${s.ip || '—'} · entrou em ${quando(s.criada)} · último uso ${quando(s.visto)}`)), b);
    }));
    $('#outras').disabled = L.length < 2;
  }

  async function carregar() {
    eu = await api('GET', '/api/conta');
    const forcado = eu.etapa === 'config2fa';
    $('#quem').textContent = `${eu.nome} · @${eu.usuario}`;
    $('#ini').textContent = (eu.nome.trim().split(/\s+/).map(x => x[0]).filter(Boolean).slice(0, 2).join('') || 'R$').toUpperCase();
    $('#lk-admin').hidden = !(eu.papel === 'admin' && eu.totp);
    $('#obrig').hidden = !forcado; $('#lk-app').hidden = forcado;
    for (const id of ['#s-dados', '#s-senha', '#s-sess', '#s-exp']) $(id).hidden = forcado;
    await doisFatores(forcado);
    if (!forcado) { dados(); await sessoes(); }
  }

  const fS = $('#f-senha');
  fS.onsubmit = e => { e.preventDefault(); enviar(fS, async () => {
    if ($('#s-nova').value !== $('#s-nova2').value) throw {msg: 'As duas senhas novas não são iguais.'};
    const r = await api('POST', '/api/conta/senha', {atual: $('#s-atual').value, nova: $('#s-nova').value});
    fS.reset(); toast(r.outrasEncerradas ? `Senha trocada. ${r.outrasEncerradas} outra(s) sessão(ões) encerrada(s).` : 'Senha trocada.'); sessoes();
  }); };
  $('#outras').onclick = async () => { try { const r = await api('POST', '/api/conta/sessoes/encerrar-outras', {}); toast(`${r.encerradas} sessão(ões) encerrada(s).`); sessoes(); } catch (x) { toast(x.msg); } };
  $('#exportar').onclick = async () => { try { const j = await api('GET', '/api/dados/exportar'); baixar(`controle-financeiro-copia-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(j, null, 1)); toast('Cópia baixada.'); } catch (x) { toast(x.msg); } };
  $('#sair').onclick = async () => { try { await api('POST', '/api/auth/sair', {}); } catch {} location.replace('/login'); };
  carregar().catch(x => { if (x.status === 401) location.replace('/login?expirou=1'); else toast(x.msg); });
})();
