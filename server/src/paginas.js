import express from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {cfg} from './config.js';
import {garantirCsrf, suspeita} from './seguranca.js';
import {manutencao} from './rotas-admin.js';

export const PUBLICO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const PAG = path.join(PUBLICO, 'pages');
export const r = express.Router();

export function pagina(res, nome, status = 200) {
  res.status(status).set('Cache-Control', 'no-store').sendFile(path.join(PAG, nome));
}
const logado = req => req.sessao && req.sessao.etapa === 'ok';

r.get('/', (req, res) => res.redirect(302, logado(req) ? '/app' : '/login'));
r.get('/app', async (req, res) => {
  if (!req.sessao || req.sessao.etapa === '2fa') return res.redirect(302, '/login' + (req.sessaoExpirou ? '?expirou=1' : ''));
  if (req.sessao.etapa === 'config2fa') return res.redirect(302, '/conta#2fa');
  if (req.usuario.papel !== 'admin' && (await manutencao()).ligada) return pagina(res, 'manutencao.html', 503);
  garantirCsrf(req, res);
  pagina(res, 'app.html');
});
r.get('/login', (req, res) => { if (logado(req)) return res.redirect(302, '/app'); garantirCsrf(req, res); pagina(res, 'login.html'); });
r.get('/cadastro', (req, res) => { if (!cfg.cadastroAberto) return pagina(res, '404.html', 404); garantirCsrf(req, res); pagina(res, 'cadastro.html'); });
for (const p of ['esqueci', 'redefinir', 'confirmar']) r.get('/' + p, (req, res) => { garantirCsrf(req, res); pagina(res, p + '.html'); });
r.get('/conta', (req, res) => {
  if (!req.sessao || req.sessao.etapa === '2fa') return res.redirect(302, '/login');
  garantirCsrf(req, res);
  pagina(res, 'conta.html');
});
r.get('/admin', (req, res) => {
  // para quem não é administrador, a página simplesmente não existe
  if (!logado(req) || req.usuario.papel !== 'admin' || !req.usuario.totp) { if (req.usuario) suspeita(req, 'admin-pagina'); return pagina(res, '404.html', 404); }
  garantirCsrf(req, res);
  pagina(res, 'admin.html');
});
