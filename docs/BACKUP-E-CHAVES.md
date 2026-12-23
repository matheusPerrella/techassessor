# Backup, restauração e troca de chaves

## Como o backup funciona

- O serviço `backup` faz uma cópia completa do banco ao ligar e depois **todo dia** na hora `BACKUP_HOUR` (padrão: 3h, horário de Brasília).
- A cópia é feita com `pg_dump` e cifrada na hora com **age** para a sua chave pública (`BACKUP_AGE_RECIPIENT`). O servidor não tem a chave privada, então mesmo quem invadir o servidor não consegue abrir os backups.
- Os arquivos ficam em `./backups/financas-AAAAMMDDTHHMMSSZ.dump.age` e são apagados depois de `BACKUP_KEEP_DAYS` dias (padrão: 30).
- Cada execução fica registrada no banco. O painel **Saúde do sistema** mostra o último backup, e um alerta aparece se ele falhar ou tiver mais de `BACKUP_MAX_AGE_HOURS` horas.
- Os dados financeiros já são cifrados dentro do banco (AES-256-GCM). Por isso o backup tem duas camadas: a do age e a dos dados.

### Cópia fora do servidor (recomendado)

Se o servidor for perdido, os backups vão junto. Para mandar uma cópia para outro lugar, crie `deploy/backup/apos-backup.sh`, monte o arquivo em `/scripts/apos-backup.sh` no serviço `backup` e torne-o executável. Ele recebe o caminho do arquivo. Exemplo com rclone (o rclone precisa estar na imagem; acrescente `rclone` no `apk add` do `deploy/backup/Dockerfile`):

```sh
#!/bin/sh
rclone copy "$1" remoto:backups-financas/ --config /scripts/rclone.conf
```

Como o arquivo já está cifrado, qualquer armazenamento serve: Backblaze B2, S3, Google Drive ou outro.

## Restaurar um backup

Faça isto também como **teste, uma vez por mês**: restaure num banco separado e confira os números, sem mexer no banco em uso.

1. No painel, ligue o **modo manutenção** (aba Manutenção).
2. Copie a chave privada para o servidor, só durante a restauração:
   `scp chave-privada-backup.txt servidor:/tmp/chave.txt`
3. Restaure num banco **novo**:
   ```bash
   source .env
   docker compose run --rm --entrypoint restaurar.sh \
     -e PGUSER=postgres -e PGPASSWORD="$POSTGRES_SUPER_PASSWORD" \
     -v /tmp/chave.txt:/chave.txt:ro \
     backup /backups/financas-AAAAMMDDTHHMMSSZ.dump.age /chave.txt financas_restaurado
   ```
   No fim, ele mostra quantos usuários, documentos e linhas de auditoria vieram e a data da última ação.
4. **Apague a chave do servidor:** `shred -u /tmp/chave.txt`.
5. Para um teste, pare aqui e apague o banco de teste:
   `docker compose exec db dropdb -U postgres financas_restaurado`
6. Para colocar o backup em uso de verdade:
   ```bash
   docker compose stop app
   docker compose exec db psql -U postgres -c "ALTER DATABASE financas RENAME TO financas_antigo_$(date +%Y%m%d);" -c "ALTER DATABASE financas_restaurado RENAME TO financas;"
   docker compose start app
   docker compose run --rm app node scripts/verify-audit.js
   ```
7. Confira no painel e desligue o modo manutenção. Apague o banco antigo quando tiver certeza.

**Teste feito na entrega:** um backup do banco de desenvolvimento foi cifrado (cabeçalho `age-encryption.org/v1`) e restaurado num banco novo. Os números bateram (3 usuários, 48 documentos, 16 linhas de auditoria). A corrente da auditoria conferiu íntegra, os documentos foram decifrados com a chave do app, e as permissões mínimas continuaram valendo: o usuário do app ainda não consegue apagar a auditoria.

## Trocar ou revogar chaves e senhas

Troque **na hora** qualquer segredo que possa ter vazado (um `.env` copiado por engano, um notebook perdido, alguém que saiu da equipe). Fora isso, troque uma vez por ano.

### Chave de criptografia dos dados (`DATA_ENCRYPTION_KEYS`)

1. Gere uma nova: `openssl rand -base64 32`.
2. No `.env`, acrescente a nova e torne-a ativa, sem tirar a antiga: `DATA_ENCRYPTION_KEYS=k1:ANTIGA,k2:NOVA` e `DATA_ENCRYPTION_KEY_ID=k2`.
3. `docker compose up -d app`. A partir daí, tudo o que for gravado usa a chave nova.
4. Recifre o que já existe: `docker compose run --rm app node scripts/rotate-data-key.js`. Deve aparecer "Restam com chave antiga: 0".
5. Tire a chave antiga do `.env` e rode `docker compose up -d app` de novo.
6. **Atenção:** os backups feitos antes da troca ainda precisam da chave antiga para ler os dados. Guarde a antiga, fora do servidor, até esses backups vencerem.

Teste feito na entrega: 48 documentos e 1 segredo de 2FA foram recifrados, e depois lidos só com a chave nova.

### Senhas do banco

```bash
docker compose exec db psql -U postgres -c "ALTER ROLE cf_app PASSWORD 'NOVA_SENHA';"
# atualize CF_APP_PASSWORD no .env e:
docker compose up -d app
```

O mesmo vale para `cf_backup` (atualize `CF_BACKUP_PASSWORD` e rode `docker compose up -d backup`) e `cf_owner` (atualize `CF_OWNER_PASSWORD`; ela só é usada nas migrações).

### Tokens e chaves de APIs (brapi, CoinGecko, SMTP, webhook)

1. No painel do serviço, **revogue** a chave antiga e gere uma nova.
2. Atualize o `.env` e rode `docker compose up -d app`.
3. Confira em **Saúde do sistema**, na parte de **Integrações**.

Permissões mínimas: a brapi e o CoinGecko só fazem leitura de cotações. Para o SMTP, use um usuário só de envio, criado para este sistema. Para o webhook de alertas, use uma URL exclusiva.

### Chave do backup (age)

1. No seu computador: `age-keygen -o chave-privada-backup-2027.txt`.
2. Troque `BACKUP_AGE_RECIPIENT` no `.env` e rode `docker compose up -d backup`.
3. Guarde a chave privada antiga até os backups antigos vencerem.

### Sessões em emergência

- Uma pessoa: no painel, vá em **Usuários** e use **Encerrar sessões** ou **Bloquear**.
- Todas as pessoas de uma vez:
  ```bash
  docker compose exec db psql -U postgres financas -c "UPDATE sessoes SET encerrada_em = now(), motivo_fim = 'emergencia' WHERE encerrada_em IS NULL;"
  ```

### Se o `.env` inteiro vazou

Siga esta ordem:

1. Ligue o modo manutenção.
2. Troque as senhas do banco.
3. Troque a chave de dados (passo a passo acima).
4. Revogue e troque os tokens das APIs, do SMTP e do webhook.
5. Encerre todas as sessões.
6. Confira o registro de ações dos últimos dias.
7. Desligue o modo manutenção.
