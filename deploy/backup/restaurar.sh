#!/bin/sh
# Restaura um backup num banco NOVO (nunca por cima do banco em uso).
# uso: restaurar.sh ARQUIVO.dump.age ARQUIVO_DA_CHAVE_PRIVADA [banco_destino]
# precisa do superusuário do Postgres em PGUSER/PGPASSWORD.
set -eu
if (set -o pipefail) 2>/dev/null; then set -o pipefail; fi
arq=${1:?informe o arquivo .dump.age}; chave=${2:?informe o arquivo da chave privada age}; destino=${3:-financas_restaurado}
case "$destino" in *[!a-z0-9_]*) echo "nome de banco inválido" >&2; exit 1;; esac
if psql -X -tAc "SELECT 1 FROM pg_database WHERE datname = '$destino'" | grep -q 1; then echo "O banco $destino já existe. Escolha outro nome." >&2; exit 1; fi
createdb -O cf_owner "$destino"
psql -X -q -d "$destino" -c "REVOKE ALL ON DATABASE \"$destino\" FROM PUBLIC; GRANT CONNECT ON DATABASE \"$destino\" TO cf_owner, cf_app, cf_backup; ALTER SCHEMA public OWNER TO cf_owner; REVOKE ALL ON SCHEMA public FROM PUBLIC;"
age -d -i "$chave" "$arq" | pg_restore --exit-on-error --no-comments -d "$destino"
echo "Restaurado em $destino. Conferência:"
psql -X -d "$destino" -c "SELECT (SELECT count(*) FROM usuarios) AS usuarios, (SELECT count(*) FROM docs WHERE NOT excluido) AS documentos, (SELECT count(*) FROM auditoria) AS linhas_auditoria, (SELECT max(em) FROM auditoria) AS ultima_acao;"
