// Instalação: cria o PRIMEIRO administrador pelo navegador, já que na hospedagem compartilhada não há terminal.
// Não é uma porta dos fundos:
//  - só funciona enquanto não existe nenhum administrador (nem pendente, nem bloqueado);
//  - exige o código SETUP_TOKEN, que só quem configura a hospedagem conhece (vale só se tiver 24+ caracteres);
//  - a conta criada é obrigada a ligar a verificação em duas etapas antes de entrar;
//  - tudo fica no registro de auditoria. Depois do primeiro administrador, a página e a rota respondem 404 para sempre.
import express from 'express';
import {randomUUID} from 'node:crypto';
import {cfg} from './config.js';
import {um, tx} from './db.js';
import {iguais, falha} from './util.js';
import {gerarHash, problemaSenha, senhaVazada} from './senhas.js';
import {auditar} from './auditoria.js';
import {limite, criarSessao, garantirCsrf, suspeita} from './seguranca.js';
import {normLogin, emailOk, usuarioOk} from './rotas-auth.js';
import {pagina} from './paginas.js';

const temAdmin = async () => !!(await um(`SELECT 1 AS x FROM usuarios WHERE papel = 'admin' LIMIT 1`));
export const instalacaoAberta = async () => cfg.codigoInstalacao.length >= 24 && !(await temAdmin());

export const paginaInstalar = async (req, res) => {
  if (!(await instalacaoAberta())) return pagina(res, '404.html', 404);
  garantirCsrf(req, res);
  pagina(res, 'instalar.html');
};

export const r = express.Router();
r.post('/', limite('instalar', 5, 15 * 60000), express.json({limit: '8kb'}), async (req, res) => {
  if (!(await instalacaoAberta())) falha(404, 'not_found', 'Não encontrado.');
  const b = req.body || {};
  if (!iguais(typeof b.codigo === 'string' ? b.codigo : '', cfg.codigoInstalacao)) {
    suspeita(req, 'instalar');
    auditar({req, categoria: 'seguranca', acao: 'instalacao.codigo_errado'});
    falha(403, 'forbidden', 'Código de instalação incorreto.');
  }
  const nome = typeof b.nome === 'string' ? b.nome.trim().replace(/\s+/g, ' ') : '', usuario = normLogin(b.usuario), email = normLogin(b.email), senha = typeof b.senha === 'string' ? b.senha : '';
  if (!nome || nome.length > 60) falha(400, 'invalid_argument', 'Preencha seu nome (até 60 letras).');
  if (!usuarioOk(usuario)) falha(400, 'invalid_argument', 'O usuário precisa ter de 3 a 30 letras minúsculas, números, ponto, hífen ou sublinhado.');
  if (!emailOk(email)) falha(400, 'invalid_argument', 'Confira o e-mail.');
  const p = problemaSenha(senha, {usuario, email, nome}); if (p) falha(400, 'invalid_argument', p);
  if (await senhaVazada(senha)) falha(400, 'invalid_argument', 'Essa senha já apareceu em vazamentos de dados na internet. Escolha outra.');
  const id = randomUUID(), h = await gerarHash(senha);
  await tx(async c => {
    // trava a instalação: dois pedidos ao mesmo tempo não criam dois administradores
    await c.query(`SELECT valor FROM contadores WHERE nome = 'instalacao' FOR UPDATE`);
    if ((await c.query(`SELECT 1 AS x FROM usuarios WHERE papel = 'admin' LIMIT 1`)).rowCount) falha(404, 'not_found', 'Não encontrado.');
    if ((await c.query('SELECT 1 AS x FROM usuarios WHERE usuario = $1 OR email = $2', [usuario, email])).rowCount) falha(409, 'invalid_argument', 'Já existe uma conta com esse usuário ou e-mail.');
    await c.query(`INSERT INTO usuarios (id, usuario, email, nome, senha_hash, papel, situacao, senha_trocada_em) VALUES ($1,$2,$3,$4,$5,'admin','ativo', NOW(3))`, [id, usuario, email, nome, h]);
    await c.query(`UPDATE contadores SET valor = valor + 1 WHERE nome = 'instalacao'`);
  });
  await auditar({req, ator: {id, usuario}, categoria: 'admin', acao: 'admin.criado_na_instalacao', alvoTipo: 'usuario', alvoId: id, detalhes: {usuario_alvo: usuario, depois: {papel: 'admin'}}});
  // entra já na etapa de configurar o 2FA; o app só abre depois disso
  await criarSessao(req, res, id, 'config2fa');
  res.json({ok: true, proximo: 'config2fa'});
});
