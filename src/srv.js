/* Versão com servidor: os dados ficam no servidor (cifrados) e o login é feito por ele.
   Este arquivo troca o banco de dados do Claude por chamadas à API do próprio site. */
(() => {
  'use strict';
  const PRE = 'data/users/me/';
  const csrf = () => (document.cookie.match(/(?:^|;\s*)__Host-csrf=([^;]+)/) || [])[1] || '';
  let saindo = false, ultimaAtividade = Date.now(), ultimoPing = Date.now();
  const irPara = u => { if (saindo) return; saindo = true; location.replace(u); };

  async function api(metodo, url, corpo, opc = {}) {
    let r;
    try {
      r = await fetch(url, {method: metodo, credentials: 'same-origin', cache: 'no-store',
        headers: {'content-type': 'application/json', 'x-csrf-token': csrf(), ...(opc.fundo ? {'x-segundo-plano': '1'} : {})},
        body: corpo === undefined ? undefined : JSON.stringify(corpo)});
    } catch { throw {code: 'rede_srv', msg: 'Sem conexão com o servidor. Verifique a internet e tente de novo.'}; }
    if (!opc.fundo) ultimoPing = Date.now();
    let j = null; try { j = await r.json(); } catch {}
    if (r.status === 401 && (!j || j.code === 'unauthenticated') && !opc.manter401) { irPara('/login?expirou=1'); throw {code: 'unauthenticated', msg: (j && j.msg) || 'Sua sessão expirou. Entre de novo.'}; }
    if (r.status === 503 && j && j.code === 'maintenance') { irPara('/app'); throw {code: 'maintenance', msg: j.msg}; }
    if (!r.ok) {
      const e = {...(j || {}), status: r.status, msg: (j && j.msg) || 'Não foi possível concluir agora. Tente de novo.'};
      // erros de validação do servidor chegam com a explicação em msg
      e.code = !j || !j.code ? 'http_' + r.status : j.code === 'invalid_argument' ? 'recusado' : j.code;
      throw e;
    }
    return j;
  }

  // ---------- banco de documentos (mesma interface usada pelo sistema) ----------
  let store = new Map(), seq = 0, versao = 0;
  const subs = [];
  const rel = p => { if (!p.startsWith(PRE)) throw {code: 'recusado', msg: 'Caminho de dados inválido.'}; return p.slice(PRE.length); };
  const cp = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  const frz = o => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(frz); } return o; };
  const md = {fromCache: false, hasPendingWrites: false};
  const sd = p => { const d = store.get(p); return {id: p.split('/').pop(), exists: d !== undefined, data: () => frz(cp(d)), metadata: md}; };
  const inCol = (c, p) => p.startsWith(c + '/') && !p.slice(c.length + 1).includes('/');
  const sc = c => { const docs = [...store.keys()].filter(p => inCol(c, p)).sort().map(sd); return {docs, size: docs.length, empty: !docs.length, docChanges: () => [], metadata: md}; };
  const fire = s => s.cb(s.d ? sd(s.p) : sc(s.p));
  const tell = p => setTimeout(() => { for (const s of subs) if (s.d ? s.p === p : inCol(s.p, p)) fire(s); }, 0);
  const tellAll = () => setTimeout(() => { for (const s of subs) fire(s); }, 0);
  const url = p => '/api/dados?c=' + encodeURIComponent(rel(p));
  const aplicar = (p, d) => { if (d == null) store.delete(p); else store.set(p, d); };

  const doc = p => ({id: p.split('/').pop(), path: p,
    get: async () => sd(p),
    set: async x => { versao++; const r = await api('PUT', url(p), {d: x}); aplicar(p, r.d); tell(p); },
    update: async x => { versao++; let r; try { r = await api('PATCH', url(p), {d: x}); } catch (e) { if (e.code === 'not_found') { store.delete(p); tell(p); } throw e; } aplicar(p, r.d); tell(p); },
    delete: async () => { versao++; await api('DELETE', url(p)); store.delete(p); tell(p); },
    onSnapshot: cb => { const s = {d: 1, p, cb}; subs.push(s); setTimeout(() => fire(s), 0); return () => { s.cb = () => {}; }; },
    collection: n => col(p + '/' + n)});
  const col = p => ({path: p, doc: id => doc(p + '/' + (id || Math.random().toString(36).slice(2))),
    get: async () => sc(p), onSnapshot: cb => { const s = {d: 0, p, cb}; subs.push(s); setTimeout(() => fire(s), 0); return () => { s.cb = () => {}; }; }});

  async function carregarTudo() {
    const r = await api('GET', '/api/dados?desde=0');
    store = new Map(r.docs.map(x => [PRE + x.c, x.d])); seq = r.seq;
  }
  // sincroniza com o que mudou em outro aparelho; pedidos automáticos não mantêm a sessão viva
  async function sincronizar() {
    if (saindo || document.hidden) return;
    const v0 = versao, ativo = ultimaAtividade > ultimoPing;
    try {
      const r = await api('GET', '/api/dados?desde=' + seq, undefined, {fundo: !ativo});
      if (versao !== v0) return; // houve gravação no meio: tenta de novo na próxima rodada
      for (const x of r.docs) aplicar(PRE + x.c, x.d);
      seq = r.seq;
      if (r.docs.length) tellAll();
    } catch {}
  }
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, () => { ultimaAtividade = Date.now(); }, {passive: true, capture: true});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(); });

  // ---------- cotações (pelo servidor; as chaves ficam lá) ----------
  const cripto = async ids => api('GET', '/api/cotacoes/cripto?ids=' + encodeURIComponent((Array.isArray(ids) ? ids : String(ids || '').split(',')).join(',')));
  const mcp = {
    describeTool: async () => ({inputSchema: null}),
    callTool: async (s, t, inp) => cripto(inp && inp.ids),
    watchTool: (s, t, inp, cb, o) => {
      let parar = false, tm = 0;
      const rodar = async () => { try { const res = await cripto(inp && inp.ids); if (!parar) cb({type: 'data', result: res}); } catch (e) { if (!parar) cb({type: 'error', error: {code: (e && e.code) || 'upstream_error'}}); } if (!parar) tm = setTimeout(rodar, Math.max(60000, (o && o.refetchInterval) || 60000)); };
      rodar();
      return () => { parar = true; clearTimeout(tm); };
    }
  };
  const brapi = async syms => api('GET', '/api/cotacoes/b3?simbolos=' + encodeURIComponent(syms.join(',')));

  // ---------- conta ----------
  const deServidor = c => ({id: c.id, nome: c.nome, usuario: c.usuario, email: c.email, tel: c.tel || '', foto: c.foto || '', ult: c.ult, pw: 1, base: 'legado', papel: c.papel});
  async function iniciar() {
    const c = await api('GET', '/api/conta');
    if (c.etapa !== 'ok') { irPara('/conta#2fa'); throw {code: 'config2fa'}; }
    await carregarTudo();
    setInterval(sincronizar, 60000);
    window.__SRV.b3 = !!(c.servicos && c.servicos.b3);
    return deServidor(c);
  }
  async function sair(destino = '/login') {
    try { await api('POST', '/api/auth/sair', {}, {manter401: true}); } catch {}
    try { sessionStorage.clear(); } catch {}
    irPara(destino);
  }

  window.__DEFC = {};
  window.__SRV = {
    db: {doc, collection: col}, mcp, brapi, iniciar, sair,
    salvarConta: p => api('PATCH', '/api/conta', p),
    trocarSenha: (atual, nova) => api('POST', '/api/conta/senha', {atual, nova}),
    desbloquear: senha => api('POST', '/api/auth/desbloquear', {senha}),
    exportar: () => api('GET', '/api/dados/exportar'),
    importar: async j => { versao++; await api('POST', '/api/dados/importar', j); await carregarTudo(); tellAll(); },
  };
})();
