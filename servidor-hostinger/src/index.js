import express from 'express';
import path from 'node:path';
import {cfg} from './config.js';
import {pool, q} from './db.js';
import {log, Falha, decifrar, decifrarTexto} from './util.js';
import {ipCliente, headers, lerCookies, carregarSessao, csrf, suspeita} from './seguranca.js';
import {r as auth} from './rotas-auth.js';
import {r as conta} from './rotas-conta.js';
import {r as dados} from './rotas-dados.js';
import {r as cotacoes} from './rotas-cotacoes.js';
import {r as admin, manutencao} from './rotas-admin.js';
import {r as paginas, pagina, PUBLICO} from './paginas.js';
import {iniciarTarefas, erroServidor} from './tarefas.js';
import {r as instalar, paginaInstalar} from './rotas-instalar.js';

export function criarApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', cfg.proxyConfiavel || false);
  app.set('query parser', 'simple');

  app.use(ipCliente, headers, lerCookies);
  // o redirecionamento http → https fica com a Hostinger (SSL › Forçar HTTPS); o app manda o HSTS
  // registro de acesso: método, rota sem parâmetros, status e tempo. Nada de corpo, cookie ou token.
  app.use((req, res, next) => {
    const t0 = Date.now(), rota = req.originalUrl.split('?')[0].slice(0, 120);
    req.rota = rota;
    res.on('finish', () => {
      if (rota.startsWith('/static/') && res.statusCode < 400) return;
      log(res.statusCode >= 500 ? 'erro' : 'info', 'pedido', {id: req.id, metodo: req.method, rota, status: res.statusCode, ms: Date.now() - t0, usuario: req.usuario ? req.usuario.id : undefined, ip: req.ipCliente});
      if (rota.startsWith('/api/') && (res.statusCode === 404 || res.statusCode === 401)) suspeita(req, String(res.statusCode));
    });
    next();
  });
  app.use('/static', express.static(path.join(PUBLICO, 'static'), {index: false, dotfiles: 'deny', maxAge: '1h', fallthrough: false}));
  app.get('/favicon.ico', (req, res) => res.status(204).end());
  app.get('/healthz', async (req, res) => {
    try { await q('SELECT 1'); res.set('Cache-Control', 'no-store').json({ok: true}); }
    catch { res.status(503).json({ok: false}); }
  });

  app.use(carregarSessao);
  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); }, csrf);
  // em manutenção, só administradores usam o sistema
  const manut = async (req, res, next) => {
    try {
      const m = await manutencao();
      if (m.ligada && !(req.usuario && req.usuario.papel === 'admin')) return res.status(503).json({code: 'maintenance', msg: m.mensagem || 'O sistema está em manutenção. Tente de novo em instantes.'});
      next();
    } catch (e) { next(e); }
  };
  app.use('/api/auth', auth);
  app.use('/api/instalar', instalar);
  app.get('/instalar', (req, res, next) => paginaInstalar(req, res).catch(next));
  app.use('/api/conta', manut, conta);
  app.use('/api/dados', manut, dados);
  app.use('/api/cotacoes', manut, cotacoes);
  app.use('/api/admin', admin);
  app.use(paginas);

  app.use('/api', (req, res) => res.status(404).json({code: 'not_found', msg: 'Não encontrado.'}));
  app.use((req, res) => pagina(res, '404.html', 404));

  // erros: a pessoa vê uma mensagem simples e um código; os detalhes ficam só no log do servidor
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    let status = 500, corpo;
    if (err instanceof Falha) { status = err.status; corpo = {code: err.code, msg: err.msg || 'Pedido recusado.', ...(err.extra || {})}; }
    else if (err && err.type === 'entity.too.large') { status = 413; corpo = {code: 'too_large', msg: 'O envio é grande demais.'}; }
    else if (err && (err.type === 'entity.parse.failed' || err.type === 'encoding.unsupported' || err.type === 'charset.unsupported')) { status = 400; corpo = {code: 'invalid_argument', msg: 'Formato do pedido inválido.'}; }
    else if (err && err.status === 404) { status = 404; corpo = {code: 'not_found', msg: 'Não encontrado.'}; }
    else {
      erroServidor();
      log('erro', 'erro interno', {id: req.id, rota: req.rota, erro: String(err && err.message || err).slice(0, 300), pilha: cfg.prod ? undefined : String(err && err.stack || '').slice(0, 1500)});
      corpo = {code: 'server_error', msg: `Algo deu errado do nosso lado. Tente de novo. Se continuar, informe o código ${req.id}.`};
    }
    if (res.headersSent) return;
    if (req.rota.startsWith('/api/') || req.rota.startsWith('/static/')) return res.status(status).json(corpo);
    pagina(res, status === 404 ? '404.html' : status === 403 ? '403.html' : status === 401 ? '401.html' : '500.html', status);
  });
  return app;
}

// Sobe o servidor (chamado pelo server.js, depois de atualizar as tabelas)
// Confere se a chave de criptografia configurada abre os dados que já estão no banco.
// Evita o pior erro possível: colar uma chave nova por engano e o app seguir gravando com ela.
export async function conferirChave() {
  const erro = () => new Error('DATA_ENCRYPTION_KEYS não abre os dados que já estão no banco. Volte a chave original, a que você guardou quando instalou.');
  const d = (await q('SELECT usuario_id, caminho, dados, chave FROM docs WHERE NOT excluido LIMIT 1')).rows[0];
  if (d) { try { decifrar(d.dados, d.chave, `doc:${d.usuario_id}:${d.caminho}`); } catch { throw erro(); } }
  const u = (await q('SELECT id, totp_cifrado, totp_chave FROM usuarios WHERE totp_cifrado IS NOT NULL LIMIT 1')).rows[0];
  if (u) { try { decifrarTexto(u.totp_cifrado, u.totp_chave, 'totp:' + u.id); } catch { throw erro(); } }
}

export async function iniciar() {
  await q('SELECT 1 FROM usuarios LIMIT 1');
  await conferirChave();
  const srv = criarApp().listen(cfg.porta, () => log('info', 'servidor no ar', {porta: cfg.porta, producao: cfg.prod, origem: cfg.origem}));
  srv.headersTimeout = 20000; srv.requestTimeout = 60000; srv.keepAliveTimeout = 5000;
  iniciarTarefas();
  const parar = () => { log('info', 'encerrando'); srv.close(() => pool.end().then(() => process.exit(0))); setTimeout(() => process.exit(0), 8000).unref(); };
  process.on('SIGTERM', parar); process.on('SIGINT', parar);
  process.on('unhandledRejection', e => log('erro', 'promessa rejeitada sem tratamento', {erro: String(e && e.message || e)}));
  return srv;
}
