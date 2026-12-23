// Confere a corrente de hashes do registro de auditoria. Sai com código 1 se algo foi alterado.
import {conferirAuditoria} from '../src/auditoria.js';
import {pool} from '../src/db.js';
const r = await conferirAuditoria();
console.log(r.ok ? `Registro íntegro: ${r.conferidas} linhas conferidas.` : `ATENÇÃO: registro alterado na linha ${r.quebraEm} (${r.motivo}). ${r.conferidas} linhas antes dela estão íntegras.`);
await pool.end();
process.exit(r.ok ? 0 : 1);
