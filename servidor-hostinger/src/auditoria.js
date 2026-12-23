import {tx, q, um} from './db.js';
import {sha256, canonico, limpar, log} from './util.js';
import {cfg} from './config.js';
import {enviarEmail} from './email.js';

const ZERO = Buffer.alloc(32);
const linhaCanonica = r => canonico({em: r.em, ator_id: r.ator_id || null, ator: r.ator || null, categoria: r.categoria, acao: r.acao, alvo_tipo: r.alvo_tipo || null, alvo_id: r.alvo_id || null, ip: r.ip || null, detalhes: r.detalhes || {}});

// Grava uma linha no registro de auditoria. Nunca grava senha, token, cookie ou valor financeiro.
export async function auditar({req, ator, categoria, acao, alvoTipo, alvoId, detalhes}) {
  const u = ator || (req && req.usuario) || null;
  const r = {
    em: new Date().toISOString(),
    ator_id: u ? u.id : null,
    ator: u ? u.usuario : null,
    categoria, acao,
    alvo_tipo: alvoTipo || null,
    alvo_id: alvoId != null ? String(alvoId).slice(0, 80) : null,
    ip: req ? req.ipCliente : null,
    detalhes: limpar(detalhes || {}),
  };
  try {
    await tx(async c => {
      // trava a corrente: uma linha de cada vez, na ordem
      await c.query(`SELECT valor FROM contadores WHERE nome = 'auditoria' FOR UPDATE`);
      const ult = (await c.query('SELECT hash FROM auditoria ORDER BY id DESC LIMIT 1')).rows[0];
      const ant = ult ? ult.hash : ZERO;
      const hash = sha256(Buffer.concat([ant, Buffer.from(linhaCanonica(r))]));
      await c.query('INSERT INTO auditoria (em, ator_id, ator, categoria, acao, alvo_tipo, alvo_id, ip, detalhes, hash_anterior, hash) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)',
        [r.em, r.ator_id, r.ator, r.categoria, r.acao, r.alvo_tipo, r.alvo_id, r.ip, r.detalhes, ant, hash]);
    });
  } catch (e) {
    log('erro', 'falha ao gravar auditoria', {acao, erro: e.message});
    alertar('auditoria', 'critico', 'Não foi possível gravar uma linha no registro de auditoria.').catch(() => {});
  }
}

// Confere a corrente de hashes. Qualquer linha alterada, apagada ou inserida no meio aparece aqui.
export async function conferirAuditoria() {
  let ant = null, n = 0, ultimoId = 0;
  for (;;) {
    const {rows} = await q('SELECT * FROM auditoria WHERE id > $1 ORDER BY id LIMIT 2000', [ultimoId]);
    if (!rows.length) break;
    for (const r of rows) {
      if (ant && !r.hash_anterior.equals(ant)) return {ok: false, conferidas: n, quebraEm: r.id, motivo: 'linha anterior removida ou alterada'};
      const h = sha256(Buffer.concat([r.hash_anterior, Buffer.from(linhaCanonica(r))]));
      if (!h.equals(r.hash)) return {ok: false, conferidas: n, quebraEm: r.id, motivo: 'conteúdo da linha alterado'};
      ant = r.hash; n++; ultimoId = r.id;
    }
  }
  return {ok: true, conferidas: n};
}

// ---------- alertas ----------
const avisados = new Map();
export async function alertar(tipo, nivel, mensagem) {
  const aberto = await um('SELECT id FROM alertas WHERE tipo = $1 AND resolvido_em IS NULL AND nivel = $2 ORDER BY id DESC LIMIT 1', [tipo, nivel]);
  if (aberto) await q('UPDATE alertas SET vezes = vezes + 1, ultimo_em = NOW(3), mensagem = $2 WHERE id = $1', [aberto.id, mensagem.slice(0, 500)]);
  else await q('INSERT INTO alertas (tipo, nivel, mensagem) VALUES ($1,$2,$3)', [tipo, nivel, mensagem.slice(0, 500)]);
  log(nivel === 'critico' ? 'erro' : 'aviso', 'alerta', {tipo, mensagem});
  // avisa fora do sistema no máximo uma vez a cada 30 minutos por tipo
  const k = tipo + ':' + nivel, ult = avisados.get(k) || 0;
  if (nivel === 'info' || Date.now() - ult < 30 * 60000) return;
  avisados.set(k, Date.now());
  const texto = `[${nivel.toUpperCase()}] ${tipo}: ${mensagem}`;
  if (cfg.alertaWebhook) {
    fetch(cfg.alertaWebhook, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({text: texto, tipo, nivel, em: new Date().toISOString()}), signal: AbortSignal.timeout(5000)})
      .catch(e => log('aviso', 'webhook de alerta falhou', {erro: e.message}));
  }
  if (cfg.alertaEmail) enviarEmail(cfg.alertaEmail, `Alerta do controle financeiro: ${tipo}`, `${texto}\n\nVeja os detalhes no painel administrativo: ${cfg.origem}/admin`).catch(() => {});
}

// Contadores em memória para notar comportamento suspeito em pouco tempo
const janelas = new Map();
export function contar(chave, janelaMs) {
  const agora = Date.now(), a = (janelas.get(chave) || []).filter(t => agora - t < janelaMs);
  a.push(agora); janelas.set(chave, a);
  return a.length;
}
export const espiar = (chave, janelaMs) => (janelas.get(chave) || []).filter(t => Date.now() - t < janelaMs).length;
setInterval(() => { const agora = Date.now(); for (const [k, a] of janelas) if (!a.length || agora - a[a.length - 1] > 3600000) janelas.delete(k); }, 300000).unref();
