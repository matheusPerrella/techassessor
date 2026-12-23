// Tarefas periódicas: conferir a auditoria e limpar registros vencidos.
// Na Hostinger o backup do banco é feito pela própria hospedagem (hPanel › Backups), então não há conferência de backup aqui.
// O app pode "dormir" quando ninguém usa; as tarefas rodam de novo quando ele acorda.
import {q} from './db.js';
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

async function auditoria() {
  const r = await conferirAuditoria();
  estado.auditoria = {...r, em: new Date().toISOString()};
  if (!r.ok) await alertar('auditoria', 'critico', `O registro de auditoria foi alterado (linha ${r.quebraEm}: ${r.motivo}).`);
}
async function limpeza() {
  await q(`DELETE FROM sessoes WHERE (encerrada_em IS NOT NULL OR expira_em < NOW(3)) AND COALESCE(encerrada_em, expira_em) < NOW(3) - INTERVAL 30 DAY`);
  await q(`DELETE FROM tokens WHERE (usado_em IS NOT NULL OR expira_em < NOW(3)) AND criado_em < NOW(3) - INTERVAL 7 DAY`);
  await q(`DELETE FROM uso_diario WHERE dia < UTC_DATE() - INTERVAL 90 DAY`);
  await q(`DELETE FROM alertas WHERE resolvido_em < NOW(3) - INTERVAL 180 DAY`);
  await q(`DELETE FROM docs WHERE excluido AND atualizado_em < NOW(3) - INTERVAL 90 DAY`);
  // convites e cadastros não confirmados somem depois de 7 dias
  await q(`DELETE FROM usuarios WHERE situacao = 'pendente' AND criado_em < NOW(3) - INTERVAL 7 DAY AND NOT EXISTS (SELECT 1 FROM tokens t WHERE t.usuario_id = usuarios.id AND t.usado_em IS NULL AND t.expira_em > NOW(3))`);
}

const rodar = (nome, fn) => fn().catch(e => log('erro', 'tarefa periódica falhou', {tarefa: nome, erro: e.message}));
export function iniciarTarefas() {
  setTimeout(() => rodar('auditoria', auditoria), 15000).unref();
  setTimeout(() => rodar('limpeza', limpeza), 60000).unref();
  setInterval(() => rodar('auditoria', auditoria), 60 * 60000).unref();
  setInterval(() => rodar('limpeza', limpeza), 6 * 3600000).unref();
}
