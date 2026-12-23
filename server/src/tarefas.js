// Tarefas periódicas: conferir backup, conferir a auditoria e limpar registros vencidos.
import {cfg} from './config.js';
import {q, um} from './db.js';
import {log} from './util.js';
import {alertar, conferirAuditoria} from './auditoria.js';

export const estado = {inicio: new Date().toISOString(), erros: [], auditoria: null};

export function erroServidor() {
  const agora = Date.now();
  estado.erros.push(agora);
  if (estado.erros.length > 500) estado.erros.splice(0, estado.erros.length - 500);
  const ultimos = estado.erros.filter(t => agora - t < 10 * 60000).length;
  if (ultimos === 5) alertar('erro_servidor', 'critico', '5 erros internos do servidor em 10 minutos. Veja os logs do servidor.').catch(() => {});
}

async function backup() {
  const b = await um('SELECT em, ok, mensagem FROM backups ORDER BY id DESC LIMIT 1');
  if (!b) return alertar('backup', 'aviso', 'Nenhum backup foi registrado ainda. Confira o serviço de backup.');
  const horas = (Date.now() - Date.parse(b.em)) / 3600000;
  if (!b.ok) return alertar('backup', 'critico', `O último backup falhou: ${String(b.mensagem || '').slice(0, 200)}`);
  if (horas > cfg.backupMaxHoras) return alertar('backup', 'critico', `O último backup bem-sucedido tem ${Math.round(horas)} horas.`);
}
async function auditoria() {
  const r = await conferirAuditoria();
  estado.auditoria = {...r, em: new Date().toISOString()};
  if (!r.ok) await alertar('auditoria', 'critico', `O registro de auditoria foi alterado (linha ${r.quebraEm}: ${r.motivo}).`);
}
async function limpeza() {
  await q(`DELETE FROM sessoes WHERE (encerrada_em IS NOT NULL OR expira_em < now()) AND coalesce(encerrada_em, expira_em) < now() - interval '30 days'`);
  await q(`DELETE FROM tokens WHERE (usado_em IS NOT NULL OR expira_em < now()) AND criado_em < now() - interval '7 days'`);
  await q(`DELETE FROM uso_diario WHERE dia < current_date - 90`);
  await q(`DELETE FROM alertas WHERE resolvido_em < now() - interval '180 days'`);
  await q(`DELETE FROM docs WHERE excluido AND atualizado_em < now() - interval '90 days'`);
  // convites e cadastros não confirmados somem depois de 7 dias
  await q(`DELETE FROM usuarios WHERE situacao = 'pendente' AND criado_em < now() - interval '7 days' AND NOT EXISTS (SELECT 1 FROM tokens t WHERE t.usuario_id = usuarios.id AND t.usado_em IS NULL AND t.expira_em > now())`);
}

const rodar = (nome, fn) => fn().catch(e => log('erro', 'tarefa periódica falhou', {tarefa: nome, erro: e.message}));
export function iniciarTarefas() {
  setTimeout(() => { rodar('auditoria', auditoria); rodar('backup', backup); }, 15000).unref();
  setInterval(() => rodar('backup', backup), 30 * 60000).unref();
  setInterval(() => rodar('auditoria', auditoria), 60 * 60000).unref();
  setInterval(() => rodar('limpeza', limpeza), 6 * 3600000).unref();
}
