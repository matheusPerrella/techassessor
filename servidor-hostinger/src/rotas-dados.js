import express from 'express';
import {q, tx, proximo} from './db.js';
import {cifrar, decifrar, falha} from './util.js';
import {validarDoc, mesclar, CAMINHO} from './validar.js';
import {auditar} from './auditoria.js';
import {limite, exigirSessao} from './seguranca.js';

export const r = express.Router();
const porUsuario = req => req.usuario ? req.usuario.id : req.ipCliente;
r.use(exigirSessao);

const MAX_DOCS = 5000, MAX_BYTES = 25 * 1024 * 1024;
// o texto cifrado fica amarrado ao dono e ao caminho
const aad = (uid, c) => `doc:${uid}:${c}`;
function caminho(req) {
  const c = req.query.c;
  if (typeof c !== 'string' || !CAMINHO.test(c)) falha(400, 'invalid_argument', 'Caminho de dados não permitido.');
  return c;
}
// uma gravação de cada vez por usuário (trava a linha da própria conta até o fim da transação)
const travar = (c, uid) => c.query('SELECT id FROM usuarios WHERE id = $1 FOR UPDATE', [uid]);
const abrir = (uid, row) => decifrar(row.dados, row.chave, aad(uid, row.caminho));

async function gravar(c, uid, cam, d, tam) {
  const {dados, chave} = cifrar(d, aad(uid, cam));
  const seq = await proximo(c, 'docs');
  await c.query(`INSERT INTO docs (usuario_id, caminho, dados, chave, tamanho, excluido, seq, atualizado_em) VALUES ($1,$2,$3,$4,$5,0,$6,NOW(3))
    ON DUPLICATE KEY UPDATE dados = $3, chave = $4, tamanho = $5, excluido = 0, seq = $6, atualizado_em = NOW(3)`, [uid, cam, dados, chave, tam, seq]);
  return seq;
}
async function cota(c, uid, cam, tam) {
  const t = (await c.query('SELECT COALESCE(SUM(CASE WHEN NOT excluido AND caminho <> $2 THEN 1 ELSE 0 END), 0) AS n, COALESCE(SUM(CASE WHEN caminho <> $2 THEN tamanho ELSE 0 END), 0) AS b FROM docs WHERE usuario_id = $1', [uid, cam])).rows[0];
  if (+t.n + 1 > MAX_DOCS || +t.b + tam > MAX_BYTES) falha(413, 'quota_exceeded', 'O espaço de dados da sua conta acabou. Apague itens antigos para continuar.');
}

// tudo o que mudou desde a última sincronização (desde=0 traz tudo)
r.get('/', limite('dados-ler', 240, 60000, porUsuario), async (req, res) => {
  const desde = /^\d{1,15}$/.test(String(req.query.desde || '0')) ? Number(req.query.desde || 0) : falha(400, 'invalid_argument', 'Parâmetro inválido.');
  const {rows} = await q('SELECT caminho, dados, chave, excluido, seq FROM docs WHERE usuario_id = $1 AND seq > $2 ORDER BY seq', [req.usuario.id, desde]);
  let seq = desde; const docs = [];
  for (const row of rows) {
    seq = Math.max(seq, Number(row.seq));
    if (row.excluido) { if (desde) docs.push({c: row.caminho, d: null}); continue; }
    docs.push({c: row.caminho, d: abrir(req.usuario.id, row)});
  }
  res.json({seq, docs});
});

const escrever = limite('dados-gravar', 300, 60000, porUsuario), escreverHora = limite('dados-gravar-hora', 5000, 3600000, porUsuario);
const json = express.json({limit: '1mb'});

r.put('/', escrever, escreverHora, json, async (req, res) => {
  const cam = caminho(req), d = req.body && req.body.d, uid = req.usuario.id;
  const tam = validarDoc(cam, d);
  const seq = await tx(async c => { await travar(c, uid); await cota(c, uid, cam, tam); return gravar(c, uid, cam, d, tam); });
  res.json({seq, d});
});

r.patch('/', escrever, escreverHora, json, async (req, res) => {
  const cam = caminho(req), p = req.body && req.body.d, uid = req.usuario.id;
  if (!p || typeof p !== 'object' || Array.isArray(p)) falha(400, 'invalid_argument', 'Formato inválido.');
  const removidos = Object.values(p).filter(v => v === null).length + (p.items && typeof p.items === 'object' ? Object.values(p.items).filter(v => v === null).length : 0);
  const out = await tx(async c => {
    await travar(c, uid);
    const row = (await c.query('SELECT caminho, dados, chave, excluido FROM docs WHERE usuario_id = $1 AND caminho = $2 FOR UPDATE', [uid, cam])).rows[0];
    if (!row || row.excluido) falha(404, 'not_found', 'Esse dado não existe mais. Recarregue a página.');
    const d = mesclar(abrir(uid, row), p), tam = validarDoc(cam, d);
    await cota(c, uid, cam, tam);
    return {seq: await gravar(c, uid, cam, d, tam), d};
  });
  if (removidos) await auditar({req, categoria: 'dados', acao: 'dados.exclusao', alvoTipo: 'documento', alvoId: cam, detalhes: {itens_removidos: removidos}});
  res.json(out);
});

r.delete('/', escrever, escreverHora, async (req, res) => {
  const cam = caminho(req);
  const uid = req.usuario.id;
  const seq = await tx(async c => {
    await travar(c, uid);
    if (!(await c.query('SELECT 1 FROM docs WHERE usuario_id = $1 AND caminho = $2 AND NOT excluido', [uid, cam])).rowCount) return null;
    const n = await proximo(c, 'docs');
    await c.query(`UPDATE docs SET dados = NULL, chave = NULL, tamanho = 0, excluido = 1, seq = $3, atualizado_em = NOW(3) WHERE usuario_id = $1 AND caminho = $2`, [uid, cam, n]);
    return n;
  });
  if (seq != null) await auditar({req, categoria: 'dados', acao: 'dados.exclusao', alvoTipo: 'documento', alvoId: cam});
  res.json({seq});
});

// ---------- cópia dos dados da própria conta ----------
r.get('/exportar', limite('exportar', 10, 3600000, porUsuario), async (req, res) => {
  const {rows} = await q('SELECT caminho, dados, chave FROM docs WHERE usuario_id = $1 AND NOT excluido ORDER BY caminho', [req.usuario.id]);
  const dados = {};
  for (const row of rows) dados[row.caminho] = abrir(req.usuario.id, row);
  await auditar({req, categoria: 'dados', acao: 'dados.exportacao', alvoTipo: 'usuario', alvoId: req.usuario.id, detalhes: {documentos: rows.length}});
  res.setHeader('Content-Disposition', `attachment; filename="controle-financeiro-copia-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({app: 'controle-financeiro', versao: 1, criado: new Date().toISOString(), dados});
});

r.post('/importar', limite('importar', 5, 3600000, porUsuario), express.json({limit: '25mb'}), async (req, res) => {
  const j = req.body;
  if (!j || j.app !== 'controle-financeiro' || !j.dados || typeof j.dados !== 'object' || Array.isArray(j.dados)) falha(400, 'invalid_argument', 'Esse arquivo não é uma cópia de segurança deste controle financeiro.');
  const docs = [], ignorados = [];
  let total = 0;
  for (const [k, d] of Object.entries(j.dados)) {
    if (!CAMINHO.test(k)) { ignorados.push(k); continue; }
    total += validarDoc(k, d);
    docs.push([k, d]);
  }
  if (docs.length > MAX_DOCS || total > MAX_BYTES) falha(413, 'quota_exceeded', 'A cópia é grande demais para o espaço da conta.');
  const uid = req.usuario.id;
  await tx(async c => {
    await travar(c, uid);
    // tudo o que existia sai de uma vez (mesmo número de sincronização para todos)
    const n = await proximo(c, 'docs');
    await c.query(`UPDATE docs SET dados = NULL, chave = NULL, tamanho = 0, excluido = 1, seq = $2, atualizado_em = NOW(3) WHERE usuario_id = $1 AND NOT excluido`, [uid, n]);
    for (const [k, d] of docs) await gravar(c, uid, k, d, Buffer.byteLength(JSON.stringify(d)));
  });
  await auditar({req, categoria: 'dados', acao: 'dados.importacao', alvoTipo: 'usuario', alvoId: uid, detalhes: {documentos: docs.length, ignorados: ignorados.length}});
  res.json({ok: true, documentos: docs.length, ignorados: ignorados.length});
});
