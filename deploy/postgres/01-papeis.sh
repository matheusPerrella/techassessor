#!/bin/sh
# Roda uma única vez, quando o volume do banco é criado (docker-entrypoint-initdb.d).
# Cria três usuários com papéis separados:
#   cf_owner  - dono das tabelas, usado só para aplicar migrações
#   cf_app    - usado pelo servidor; sem poder de criar tabelas nem apagar a auditoria
#   cf_backup - só leitura, usado pelo backup
set -eu
: "${CF_OWNER_PASSWORD:?defina CF_OWNER_PASSWORD}" "${CF_APP_PASSWORD:?defina CF_APP_PASSWORD}" "${CF_BACKUP_PASSWORD:?defina CF_BACKUP_PASSWORD}"
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v owner_pw="$CF_OWNER_PASSWORD" -v app_pw="$CF_APP_PASSWORD" -v backup_pw="$CF_BACKUP_PASSWORD" -v db="$POSTGRES_DB" <<'SQL'
CREATE ROLE cf_owner LOGIN PASSWORD :'owner_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE;
CREATE ROLE cf_app LOGIN PASSWORD :'app_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE CONNECTION LIMIT 30;
CREATE ROLE cf_backup LOGIN PASSWORD :'backup_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE CONNECTION LIMIT 3;
GRANT pg_read_all_data TO cf_backup;
ALTER DATABASE :"db" OWNER TO cf_owner;
REVOKE ALL ON DATABASE :"db" FROM PUBLIC;
GRANT CONNECT ON DATABASE :"db" TO cf_owner, cf_app, cf_backup;
ALTER SCHEMA public OWNER TO cf_owner;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
SQL
