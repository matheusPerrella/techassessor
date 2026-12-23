#!/bin/sh
# Backup do banco: pg_dump (formato custom, comprimido) cifrado com age para a CHAVE PÚBLICA de BACKUP_AGE_RECIPIENT.
# A chave privada NÃO fica no servidor: quem invadir o servidor não consegue abrir os backups.
set -eu
if (set -o pipefail) 2>/dev/null; then set -o pipefail; fi
: "${BACKUP_AGE_RECIPIENT:?defina BACKUP_AGE_RECIPIENT (chave pública age1...)}"
DIR=${BACKUP_DIR:-/backups}; KEEP=${BACKUP_KEEP_DAYS:-30}
mkdir -p "$DIR"; umask 077
ts=$(date -u +%Y%m%dT%H%M%SZ); arq="$DIR/financas-$ts.dump.age"; tmp="$arq.parcial"
registrar() {
  psql -X -q -v ON_ERROR_STOP=1 -v ok="$1" -v bytes="$2" -v arq="$(basename "$arq")" -v msg="$3" <<'SQL'
INSERT INTO backups (ok, bytes, arquivo, mensagem) VALUES (:'ok'::boolean, NULLIF(:'bytes', '')::bigint, :'arq', NULLIF(:'msg', ''));
SQL
}
if pg_dump --format=custom --compress=6 | age -r "$BACKUP_AGE_RECIPIENT" -o "$tmp" && [ -s "$tmp" ]; then
  mv "$tmp" "$arq"
  bytes=$(wc -c < "$arq" | tr -d ' ')
  registrar true "$bytes" ''
  find "$DIR" -maxdepth 1 -name 'financas-*.dump.age' -mtime +"$KEEP" -delete
  # cópia fora do servidor (opcional): coloque um script em /scripts/apos-backup.sh (ex.: rclone ou aws s3 cp)
  if [ -x /scripts/apos-backup.sh ]; then /scripts/apos-backup.sh "$arq" || registrar false '' 'backup feito, mas a cópia externa falhou'; fi
  echo "backup ok: $arq ($bytes bytes)"
else
  rm -f "$tmp"
  registrar false '' 'pg_dump ou criptografia falhou' || true
  echo "backup FALHOU" >&2
  exit 1
fi
