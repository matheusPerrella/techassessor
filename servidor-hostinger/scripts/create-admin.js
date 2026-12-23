// Cria o primeiro administrador (ou promove alguém), pelo terminal do servidor.
// Não existe senha mestra: o administrador recebe um link de uso único para criar a própria senha
// e, no primeiro acesso, é obrigado a configurar a verificação em duas etapas.
//   npm run create-admin -- --usuario maria --email maria@exemplo.com --nome "Maria Silva"
import {parseArgs} from 'node:util';
import {randomUUID} from 'node:crypto';
import {cfg} from '../src/config.js';
import {pool, tx} from '../src/db.js';
import {sha256, token} from '../src/util.js';
import {auditar} from '../src/auditoria.js';
import {enviarEmail} from '../src/email.js';

const {values: a} = parseArgs({options: {usuario: {type: 'string'}, email: {type: 'string'}, nome: {type: 'string'}}});
const usuario = String(a.usuario || '').toLowerCase(), email = String(a.email || '').toLowerCase(), nome = String(a.nome || '').trim();
if (!/^[a-z0-9._-]{3,30}$/.test(usuario) || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) || !nome) {
  console.error('Uso: npm run create-admin -- --usuario NOME --email EMAIL --nome "Nome completo"'); process.exit(1);
}
const tok = token(32);
let papelAntes = null;
const u = await tx(async c => {
  let u = (await c.query('SELECT id, usuario, papel FROM usuarios WHERE usuario = $1 OR email = $2', [usuario, email])).rows[0];
  if (u) papelAntes = u.papel;
  if (u) await c.query(`UPDATE usuarios SET papel = 'admin', atualizado_em = NOW(3) WHERE id = $1`, [u.id]);
  else { u = {id: randomUUID(), usuario, papel: 'admin'}; await c.query(`INSERT INTO usuarios (id, usuario, email, nome, papel, situacao) VALUES ($1,$2,$3,$4,'admin','pendente')`, [u.id, usuario, email, nome]); }
  await c.query(`INSERT INTO tokens (usuario_id, tipo, token_hash, expira_em) VALUES ($1, 'convite', $2, NOW(3) + INTERVAL 24 HOUR)`, [u.id, sha256(tok)]);
  return u;
});
await auditar({ator: {id: null, usuario: 'terminal'}, categoria: 'admin', acao: 'admin.criado_pelo_terminal', alvoTipo: 'usuario', alvoId: u.id, detalhes: {usuario_alvo: usuario, antes: papelAntes ? {papel: papelAntes} : 'conta nova', depois: {papel: 'admin'}}});
const link = `${cfg.origem}/redefinir#t=${tok}&convite=1`;
const ok = await enviarEmail(email, 'Acesso de administrador ao controle financeiro', `Olá, ${nome}.\n\nPara criar sua senha de administrador, abra este link em até 24 horas:\n${link}\n\nNo primeiro acesso você vai configurar a verificação em duas etapas.`);
console.log(ok ? `Pronto. Enviamos o link para ${email}.` : 'O e-mail não pôde ser enviado.');
// o link aparece só neste terminal, uma vez, e não vai para nenhum log
if (!ok || process.env.SHOW_LINK === '1') console.log('Link de uso único (24 horas):', link);
await pool.end();
