// Troca da chave de criptografia dos dados.
// 1. Gere uma chave nova:  openssl rand -base64 32
// 2. Acrescente em DATA_ENCRYPTION_KEYS (ex.: k1:ANTIGA,k2:NOVA) e mude DATA_ENCRYPTION_KEY_ID para k2. Reinicie o app.
// 3. Rode:  npm run rotate-data-key   (recifra tudo com a chave nova)
// 4. Quando terminar sem erros, tire a chave antiga de DATA_ENCRYPTION_KEYS e reinicie de novo.
import {cfg} from '../src/config.js';
import {pool, q} from '../src/db.js';
import {cifrar, decifrar, cifrarTexto, decifrarTexto} from '../src/util.js';
const ativa = cfg.chaves.ativa;
let docs = 0, totp = 0;
for (;;) {
  const {rows} = await q('SELECT usuario_id, caminho, dados, chave FROM docs WHERE NOT excluido AND chave <> $1 LIMIT 200', [ativa]);
  if (!rows.length) break;
  for (const r of rows) {
    const aad = `doc:${r.usuario_id}:${r.caminho}`, n = cifrar(decifrar(r.dados, r.chave, aad), aad);
    await q('UPDATE docs SET dados = $3, chave = $4 WHERE usuario_id = $1 AND caminho = $2 AND chave = $5', [r.usuario_id, r.caminho, n.dados, n.chave, r.chave]);
    docs++;
  }
}
const {rows: us} = await q('SELECT id, totp_cifrado, totp_chave FROM usuarios WHERE totp_cifrado IS NOT NULL AND totp_chave <> $1', [ativa]);
for (const u of us) {
  const n = cifrarTexto(decifrarTexto(u.totp_cifrado, u.totp_chave, 'totp:' + u.id), 'totp:' + u.id);
  await q('UPDATE usuarios SET totp_cifrado = $2, totp_chave = $3 WHERE id = $1', [u.id, n.dados, n.chave]);
  totp++;
}
await q('UPDATE usuarios SET totp_pendente = NULL WHERE totp_pendente IS NOT NULL');
const resto = (await q('SELECT count(*)::int AS n FROM docs WHERE NOT excluido AND chave <> $1', [ativa])).rows[0].n;
console.log(`Recifrados: ${docs} documentos e ${totp} segredos de 2FA com a chave "${ativa}". Restam com chave antiga: ${resto}.`);
await pool.end();
