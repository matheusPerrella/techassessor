(() => {
  'use strict';
  const {$, $$, api, h, quando, enviar, toast, erro} = window.CF;
  const C = $('#conteudo');
  const tag = (txt, tipo) => h('span', {class: 'tag ' + (tipo || '')}, txt);
  const cartao = (t, v, p, tipo) => h('div', {class: 'cartao'}, h('small', {}, t), h('b', {}, v), p ? h('p', {}, p) : '', tipo ? tag(tipo[0], tipo[1]) : '');
  const tabela = (cab, linhas) => h('div', {class: 'rolar'}, h('table', {class: 'tabela'}, h('thead', {}, h('tr', {}, ...cab.map(c => h('th', {}, c)))), h('tbody', {}, ...linhas)));
  const vazio = t => h('p', {class: 'vazio'}, t);
  const det = o => { try { const s = JSON.stringify(o); return s === '{}' ? '' : s.slice(0, 400); } catch { return ''; } };

  function pedir({titulo, sub, campos = [], botao = 'Confirmar', perigo}) {
    const d = $('#dlg'), f = $('#dlg-f'), c = $('#dlg-c');
    $('#dlg-t').textContent = titulo; $('#dlg-s').textContent = sub || ''; $('#dlg-ok').textContent = botao; $('#dlg-ok').className = 'btn pri' + (perigo ? ' neg' : ''); erro(f, '');
    c.replaceChildren(...campos.map(([k, l, tipo, opc]) => h('div', {class: 'f'}, h('label', {for: 'dlg-' + k}, l),
      tipo === 'select' ? h('select', {id: 'dlg-' + k}, ...opc.map(([v, t]) => h('option', {value: v}, t))) : h('input', {id: 'dlg-' + k, type: tipo || 'text', maxlength: 254}))));
    return new Promise(ok => {
      const fim = v => { f.onsubmit = null; d.close(); ok(v); };
      $('#dlg-x').onclick = () => fim(null); d.oncancel = () => fim(null);
      f.onsubmit = e => { e.preventDefault(); fim(Object.fromEntries(campos.map(([k]) => [k, $('#dlg-' + k).value]))); };
      d.showModal(); const i = c.querySelector('input,select'); if (i) i.focus();
    });
  }
  const acao = async (fn, msg) => { try { await fn(); if (msg) toast(msg); } catch (x) { toast(x.msg); } };

  // ---------- saúde ----------
  async function saude() {
    const s = await api('GET', '/api/admin/saude');
    const al = s.alertasAbertos || {}, fa = s.falhas24h || {}, nAl = (al.critico || 0) + (al.aviso || 0) + (al.info || 0);
    const conf = h('button', {class: 'btn pq', type: 'button'}, 'Conferir agora');
    conf.onclick = () => acao(async () => { const r = await api('GET', '/api/admin/logs/conferir'); toast(r.ok ? `Registro íntegro: ${r.conferidas} linhas conferidas.` : `ATENÇÃO: registro alterado na linha ${r.quebraEm}.`); saude(); });
    const aud = s.auditoria;
    C.replaceChildren(
      h('section', {class: 'sec'}, h('h2', {}, 'Situação agora'), h('div', {class: 'grade'},
        cartao('Banco de dados', s.banco.ok ? 'No ar' : 'Fora do ar', s.banco.ok ? `Respondeu em ${s.banco.ms.toFixed(1)} ms` : s.banco.erro, s.banco.ok ? ['ok', 'bom'] : ['problema', 'ruim']),
        s.backup.hospedagem ? cartao('Backup', 'Automático', 'Feito pela Hostinger. Veja e restaure em hPanel › Backups.', ['ok', 'bom']) : cartao('Último backup', s.backup.nunca ? 'Nenhum ainda' : quando(s.backup.em), s.backup.nunca ? 'Configure o serviço de backup.' : `há ${s.backup.horas} h${s.backup.bytes ? ' · ' + (s.backup.bytes / 1048576).toFixed(1) + ' MB' : ''}`, s.backup.ok ? ['ok', 'bom'] : ['atenção', 'ruim']),
        cartao('Alertas abertos', String(nAl), al.critico ? `${al.critico} crítico(s)` : 'Nenhum crítico', al.critico ? ['crítico', 'ruim'] : nAl ? ['ver alertas', 'alerta'] : ['ok', 'bom']),
        cartao('Falhas nas últimas 24 h', String(Object.values(fa).reduce((a, b) => a + b, 0)), `Senha errada: ${fa['login.falha'] || 0} · 2FA errado: ${fa['2fa.falha'] || 0} · Acessos negados: ${fa['acesso.negado'] || 0} · Limites: ${fa['limite.excedido'] || 0}`),
        cartao('Erros do servidor (24 h)', String(s.errosServidor24h), 'Contados desde que o servidor ligou.', s.errosServidor24h ? ['ver logs', 'alerta'] : ['ok', 'bom']),
        cartao('Sessões ativas', String(s.sessoesAtivas), `Usuários: ${s.usuarios.ativo || 0} ativos, ${s.usuarios.bloqueado || 0} bloqueados, ${s.usuarios.pendente || 0} pendentes`),
        h('div', {class: 'cartao'}, h('small', {}, 'Registro de auditoria'), h('b', {}, !aud ? 'Ainda não conferido' : aud.ok ? 'Íntegro' : 'ALTERADO'), aud ? h('p', {}, `${aud.conferidas} linhas · conferido em ${quando(aud.em)}`) : '', aud ? tag(aud.ok ? 'ok' : 'crítico', aud.ok ? 'bom' : 'ruim') : '', h('div', {class: 'bt'}, conf)),
        cartao('Manutenção', s.manutencao.ligada ? 'Ligada' : 'Desligada', s.manutencao.ligada ? 'Só administradores entram.' : 'Todos podem usar.', s.manutencao.ligada ? ['ligada', 'alerta'] : null),
        cartao('E-mail', s.emailConfigurado ? 'Configurado' : 'Não configurado', s.emailConfigurado ? 'Recuperação de senha e alertas funcionam.' : 'Configure SMTP_HOST para recuperar senhas.', s.emailConfigurado ? ['ok', 'bom'] : ['atenção', 'ruim']),
      )),
      h('section', {class: 'sec'}, h('h2', {}, 'Integrações'), h('p', {class: 'sub'}, `Limite diário de buscas de cotações: ${s.limiteDiarioCotacoes}. Uso hoje: ${s.usoHoje.map(u => u.chave.replace('cotacoes:', '') + ' ' + u.vezes).join(', ') || 'nenhum'}.`),
        s.integracoes.length ? tabela(['Serviço', 'Último sucesso', 'Última falha', 'Falhas seguidas', 'Último erro'], s.integracoes.map(i => h('tr', {}, h('td', {}, i.nome), h('td', {}, quando(i.ultimo_ok)), h('td', {}, quando(i.ultima_falha)), h('td', {}, String(i.falhas_seguidas)), h('td', {class: 'det'}, i.erro || ''))))
          : vazio('Nenhuma busca de cotação feita ainda.'),
        s.cotacoesConfiguradas.brapi ? '' : h('p', {class: 'aviso'}, 'BRAPI_TOKEN não está configurado: as cotações da B3 ficam indisponíveis.')),
      h('p', {class: 'hint'}, `Versão ${s.versao} · Node ${s.node} · no ar desde ${quando(s.noArDesde)}`),
    );
  }

  // ---------- usuários ----------
  async function usuarios(busca = '') {
    const {usuarios: L} = await api('GET', '/api/admin/usuarios?busca=' + encodeURIComponent(busca));
    const campo = h('input', {type: 'search', placeholder: 'Nome, usuário ou e-mail', value: busca, maxlength: 60, 'aria-label': 'Buscar usuário'});
    const fb = h('form', {class: 'filtros', novalidate: true}, h('div', {class: 'f'}, campo), h('button', {class: 'btn', type: 'submit'}, 'Buscar'));
    fb.onsubmit = e => { e.preventDefault(); usuarios(campo.value.trim()); };
    const conv = h('button', {class: 'btn pri', type: 'button'}, 'Convidar usuário');
    conv.onclick = async () => {
      const v = await pedir({titulo: 'Convidar usuário', sub: 'A pessoa recebe um link por e-mail para criar a própria senha (vale 72 horas).', campos: [['nome', 'Nome'], ['usuario', 'Usuário para entrar'], ['email', 'E-mail', 'email'], ['papel', 'Papel', 'select', [['usuario', 'Usuário comum'], ['admin', 'Administrador (exige 2FA)']]]], botao: 'Enviar convite'});
      if (v) acao(async () => { const r = await api('POST', '/api/admin/usuarios/convidar', v); toast(r.emailEnviado ? 'Convite enviado.' : 'Conta criada, mas o e-mail não saiu. Confira o SMTP.'); usuarios(busca); });
    };
    const linhas = L.map(u => {
      const sit = u.situacao === 'ativo' ? (u.bloqueado_ate && Date.parse(u.bloqueado_ate) > Date.now() ? tag('travado por senha errada', 'alerta') : tag('ativo', 'bom')) : u.situacao === 'bloqueado' ? tag('bloqueado', 'ruim') : tag('pendente', 'info');
      const bts = [];
      const b = (t, fn, neg) => { const x = h('button', {class: 'btn pq' + (neg ? ' neg' : ''), type: 'button'}, t); x.onclick = fn; bts.push(x); };
      if (u.situacao === 'bloqueado' || u.falhas_login > 0) b('Desbloquear', () => acao(async () => { await api('POST', `/api/admin/usuarios/${u.id}/desbloquear`, {}); usuarios(busca); }, 'Usuário desbloqueado.'));
      if (u.situacao !== 'bloqueado') b('Bloquear', async () => { const v = await pedir({titulo: `Bloquear ${u.usuario}`, sub: 'A pessoa sai na hora de todos os aparelhos e não consegue mais entrar.', campos: [['motivo', 'Motivo (fica no registro)']], botao: 'Bloquear', perigo: true}); if (v) acao(async () => { await api('POST', `/api/admin/usuarios/${u.id}/bloquear`, v); usuarios(busca); }, 'Usuário bloqueado.'); }, true);
      if (u.sessoes) b('Encerrar sessões', () => acao(async () => { const r = await api('POST', `/api/admin/usuarios/${u.id}/encerrar-sessoes`, {}); toast(`${r.encerradas} sessão(ões) encerrada(s).`); usuarios(busca); }));
      b(u.papel === 'admin' ? 'Tornar usuário comum' : 'Tornar administrador', async () => { const v = await pedir({titulo: 'Mudar papel', sub: u.papel === 'admin' ? `${u.usuario} deixa de ser administrador.` : `${u.usuario} vira administrador e vai precisar configurar o 2FA no próximo acesso.`, botao: 'Mudar'}); if (v) acao(async () => { await api('POST', `/api/admin/usuarios/${u.id}/papel`, {papel: u.papel === 'admin' ? 'usuario' : 'admin'}); usuarios(busca); }, 'Papel alterado.'); });
      if (u.totp_ativo) b('Zerar 2FA', async () => { const v = await pedir({titulo: `Zerar 2FA de ${u.usuario}`, sub: 'Use só quando a pessoa perdeu o celular e os códigos de recuperação, depois de confirmar quem ela é.', botao: 'Zerar', perigo: true}); if (v) acao(async () => { await api('POST', `/api/admin/usuarios/${u.id}/zerar-2fa`, {}); usuarios(busca); }, '2FA zerado.'); }, true);
      return h('tr', {}, h('td', {}, h('b', {}, u.nome), h('div', {class: 'hint'}, `@${u.usuario} · ${u.email}`)), h('td', {}, u.papel === 'admin' ? tag('admin', 'info') : 'usuário'), h('td', {}, sit),
        h('td', {}, u.totp_ativo ? tag('ligado', 'bom') : tag('desligado')), h('td', {}, quando(u.ultimo_login)), h('td', {}, String(u.sessoes)), h('td', {}, h('div', {class: 'bt', style: 'margin:0'}, ...bts)));
    });
    C.replaceChildren(h('section', {class: 'sec'}, h('div', {class: 'cab', style: 'margin:0'}, h('h2', {}, 'Usuários'), h('div', {class: 'acoes'}, conv)),
      h('p', {class: 'sub'}, 'Os dados financeiros de cada pessoa ficam cifrados e não aparecem aqui.'), fb,
      L.length ? tabela(['Pessoa', 'Papel', 'Situação', '2FA', 'Último acesso', 'Sessões', 'Ações'], linhas) : vazio('Nenhum usuário encontrado.')));
  }

  // ---------- registro de ações ----------
  async function logs(filtro = {}, pagina = 1) {
    const qs = new URLSearchParams({...filtro, pagina}).toString();
    const r = await api('GET', '/api/admin/logs?' + qs);
    const campo = (k, l, tipo = 'text', opc) => h('div', {class: 'f'}, h('label', {for: 'lf-' + k}, l), opc ? h('select', {id: 'lf-' + k}, ...opc.map(([v, t]) => h('option', {value: v, selected: filtro[k] === v}, t))) : h('input', {id: 'lf-' + k, type: tipo, value: filtro[k] || '', maxlength: 60}));
    const f = h('form', {class: 'filtros', novalidate: true}, campo('categoria', 'Categoria', 'text', [['', 'Todas'], ['seguranca', 'Segurança'], ['admin', 'Administração'], ['dados', 'Dados']]), campo('acao', 'Ação começa com'), campo('usuario', 'Usuário'), campo('de', 'De', 'date'), campo('ate', 'Até', 'date'), h('button', {class: 'btn', type: 'submit'}, 'Filtrar'));
    f.onsubmit = e => { e.preventDefault(); const o = {}; for (const k of ['categoria', 'acao', 'usuario', 'de', 'ate']) { const v = $('#lf-' + k).value.trim(); if (v) o[k] = v; } logs(o, 1); };
    const nav = h('div', {class: 'bt'});
    if (pagina > 1) { const b = h('button', {class: 'btn', type: 'button'}, 'Mais recentes'); b.onclick = () => logs(filtro, pagina - 1); nav.append(b); }
    if (r.mais) { const b = h('button', {class: 'btn', type: 'button'}, 'Mais antigos'); b.onclick = () => logs(filtro, pagina + 1); nav.append(b); }
    C.replaceChildren(h('section', {class: 'sec'}, h('h2', {}, 'Registro de ações'), h('p', {class: 'sub'}, 'Entradas, falhas, trocas de senha, ações de administradores, exclusões e exportações. O registro não pode ser alterado: cada linha é encadeada à anterior.'), f,
      r.logs.length ? tabela(['Quando', 'Quem', 'Categoria', 'Ação', 'Alvo', 'IP', 'Detalhes'], r.logs.map(l => h('tr', {}, h('td', {}, quando(l.em)), h('td', {}, l.ator || '—'), h('td', {}, l.categoria), h('td', {}, h('b', {}, l.acao)), h('td', {class: 'det'}, l.alvo_tipo ? `${l.alvo_tipo}: ${l.alvo_id || ''}` : ''), h('td', {}, l.ip || ''), h('td', {class: 'det'}, det(l.detalhes)))))
        : vazio('Nada encontrado com esses filtros.'), nav));
  }

  // ---------- falhas ----------
  async function falhas() {
    const r = await api('GET', '/api/admin/falhas');
    const NOMES = {'login.falha': 'Senha errada', '2fa.falha': 'Código 2FA errado', 'acesso.negado': 'Acesso negado', 'limite.excedido': 'Limite de pedidos', 'login.bloqueado': 'Tentativa com conta travada', 'desbloqueio.falha': 'Senha errada na tela bloqueada', 'confirmacao_senha.falha': 'Senha errada ao confirmar ação'};
    C.replaceChildren(
      h('section', {class: 'sec'}, h('h2', {}, 'Últimos 7 dias'), r.porAcao.length ? h('div', {class: 'grade'}, ...r.porAcao.map(a => cartao(NOMES[a.acao] || a.acao, String(a.n)))) : vazio('Nenhuma falha registrada.')),
      h('section', {class: 'sec'}, h('h2', {}, 'Por endereço IP (24 h)'), r.porIp.length ? tabela(['IP', 'Falhas', 'Última'], r.porIp.map(x => h('tr', {}, h('td', {}, x.ip || '—'), h('td', {}, String(x.n)), h('td', {}, quando(x.ultima))))) : vazio('Nada nas últimas 24 horas.')),
      h('section', {class: 'sec'}, h('h2', {}, 'Por conta (24 h)'), r.porConta.length ? tabela(['Conta', 'Falhas', 'Última'], r.porConta.map(x => h('tr', {}, h('td', {}, x.usuario), h('td', {}, String(x.n)), h('td', {}, quando(x.ultima))))) : vazio('Nada nas últimas 24 horas.')),
      h('section', {class: 'sec'}, h('h2', {}, 'Integrações com falha'), r.integracoes.length ? tabela(['Serviço', 'Última falha', 'Falhas seguidas', 'Erro'], r.integracoes.map(i => h('tr', {}, h('td', {}, i.nome), h('td', {}, quando(i.ultima_falha)), h('td', {}, String(i.falhas_seguidas)), h('td', {class: 'det'}, i.erro || '')))) : vazio('Nenhuma.')),
      h('section', {class: 'sec'}, h('h2', {}, 'Últimas falhas'), r.ultimas.length ? tabela(['Quando', 'Tipo', 'Conta', 'IP', 'Detalhes'], r.ultimas.map(x => h('tr', {}, h('td', {}, quando(x.em)), h('td', {}, NOMES[x.acao] || x.acao), h('td', {}, x.ator || '—'), h('td', {}, x.ip || ''), h('td', {class: 'det'}, det(x.detalhes))))) : vazio('Nenhuma.'),
        r.errosServidor.length ? h('p', {class: 'aviso'}, `Erros internos do servidor desde que ligou: ${r.errosServidor.length}. Último em ${quando(r.errosServidor[r.errosServidor.length - 1])}. Os detalhes ficam no log do servidor.`) : ''),
    );
  }

  // ---------- alertas ----------
  async function alertas(todos = false) {
    const r = await api('GET', '/api/admin/alertas' + (todos ? '?todos=1' : ''));
    const alt = h('button', {class: 'btn', type: 'button'}, todos ? 'Mostrar só abertos' : 'Mostrar também os resolvidos');
    alt.onclick = () => alertas(!todos);
    C.replaceChildren(h('section', {class: 'sec'}, h('div', {class: 'cab', style: 'margin:0'}, h('h2', {}, 'Alertas'), h('div', {class: 'acoes'}, alt)),
      h('p', {class: 'sub'}, 'Avisos automáticos: muitas senhas erradas, erros do servidor, falhas de integração, uso alto das APIs e alteração no registro de auditoria.'),
      r.alertas.length ? tabela(['Nível', 'Tipo', 'Mensagem', 'Vezes', 'Último', ''], r.alertas.map(a => {
        const b = h('button', {class: 'btn pq', type: 'button', hidden: !!a.resolvido_em}, 'Resolver');
        b.onclick = () => acao(async () => { await api('POST', `/api/admin/alertas/${a.id}/resolver`, {}); alertas(todos); }, 'Alerta resolvido.');
        return h('tr', {}, h('td', {}, tag(a.nivel, a.nivel === 'critico' ? 'ruim' : a.nivel === 'aviso' ? 'alerta' : 'info')), h('td', {}, a.tipo), h('td', {}, a.mensagem), h('td', {}, String(a.vezes)), h('td', {}, quando(a.ultimo_em)), h('td', {}, a.resolvido_em ? tag('resolvido', 'bom') : b));
      })) : vazio('Nenhum alerta aberto.')));
  }

  // ---------- manutenção ----------
  async function manut() {
    const m = await api('GET', '/api/admin/manutencao');
    const ck = h('input', {type: 'checkbox', id: 'm-on', checked: m.ligada}), msg = h('input', {id: 'm-msg', value: m.mensagem || '', maxlength: 300, placeholder: 'Ex.: Voltamos às 22h.'});
    const f = h('form', {novalidate: true}, h('label', {class: 'ck', for: 'm-on'}, ck, 'Ligar o modo manutenção (só administradores entram)'), h('div', {class: 'f'}, h('label', {for: 'm-msg'}, 'Mensagem para quem tentar entrar'), msg), h('p', {class: 'err', role: 'alert'}), h('div', {class: 'bt'}, h('button', {class: 'btn pri', type: 'submit'}, 'Salvar')));
    f.onsubmit = e => { e.preventDefault(); enviar(f, async () => { await api('POST', '/api/admin/manutencao', {ligada: ck.checked, mensagem: msg.value}); toast(ck.checked ? 'Modo manutenção ligado.' : 'Modo manutenção desligado.'); }); };
    C.replaceChildren(h('section', {class: 'sec'}, h('h2', {}, 'Modo manutenção'), h('p', {class: 'sub'}, 'Use durante atualizações e restaurações de backup. Os usuários comuns veem um aviso e não conseguem gravar nada.'), f));
  }

  const ABAS = {saude, usuarios, logs, falhas, alertas, manut};
  async function abrir(k) {
    for (const b of $$('#abas button')) b.setAttribute('aria-selected', String(b.dataset.aba === k));
    C.replaceChildren(h('p', {class: 'vazio'}, 'Carregando…'));
    try { await ABAS[k](); } catch (x) { if (x.status === 401 || x.status === 404) location.replace('/login'); else C.replaceChildren(h('p', {class: 'aviso'}, x.msg)); }
    history.replaceState(null, '', '#' + k);
  }
  $('#abas').addEventListener('click', e => { const b = e.target.closest('[data-aba]'); if (b) abrir(b.dataset.aba); });
  $('#sair').onclick = async () => { try { await api('POST', '/api/auth/sair', {}); } catch {} location.replace('/login'); };
  api('GET', '/api/conta').then(u => { $('#quem').textContent = `${u.nome} · @${u.usuario}`; }).catch(() => {});
  abrir(ABAS[location.hash.slice(1)] ? location.hash.slice(1) : 'saude');
})();
