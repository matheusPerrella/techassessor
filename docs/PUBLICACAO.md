# Publicação no domínio: passo a passo e checklist

Este guia sobe o sistema num servidor próprio (VPS) com Docker. No fim, o sistema fica em `https://seu-dominio`, com HTTPS automático, banco fechado para a internet e backup diário cifrado.

## O que você precisa

- Um servidor Linux (VPS) com 1 GB de RAM ou mais, com Ubuntu 24.04, por exemplo.
- Um domínio ou subdomínio, como `financas.seudominio.com.br`.
- Uma conta de e-mail para envio (SMTP), para a recuperação de senha, os convites e os alertas. Serve um serviço transacional como Amazon SES, Brevo, Mailgun ou Postmark, ou o SMTP do seu provedor.
- Um token da brapi (brapi.dev), se quiser cotações da B3.
- No seu computador, o programa `age` (age-encryption.org), para criar a chave dos backups.

## 1. Preparar o servidor

1. Atualize o sistema e ligue as atualizações automáticas de segurança: `sudo apt update && sudo apt upgrade -y && sudo apt install -y unattended-upgrades`.
2. Entre por SSH só com chave. Em `/etc/ssh/sshd_config`, use `PasswordAuthentication no` e `PermitRootLogin no`.
3. Ligue o firewall e deixe abertas só as portas 22, 80 e 443:
   `sudo ufw allow 22/tcp && sudo ufw allow 80/tcp && sudo ufw allow 443 && sudo ufw enable`
4. Instale o Docker e o Compose seguindo docs.docker.com/engine/install/ubuntu.

## 2. Apontar o domínio

No painel do seu domínio, crie um registro **A** (e **AAAA**, se houver IPv6) de `financas.seudominio.com.br` para o IP do servidor. Espere propagar: `dig +short financas.seudominio.com.br` deve mostrar o IP.

## 3. Copiar o projeto e preencher o `.env`

```bash
git clone <seu repositório privado> controle-financeiro && cd controle-financeiro
cp .env.example .env && chmod 600 .env
```

Preencha o `.env`:

| O quê | Como gerar |
|---|---|
| `POSTGRES_SUPER_PASSWORD`, `CF_OWNER_PASSWORD`, `CF_APP_PASSWORD`, `CF_BACKUP_PASSWORD` | `openssl rand -hex 32`, um para cada |
| `DATA_ENCRYPTION_KEYS` | `k1:` seguido de `openssl rand -base64 32` |
| `BACKUP_AGE_RECIPIENT` | no **seu computador**: `age-keygen -o chave-privada-backup.txt`; copie só a linha `age1...` (chave pública) |
| `DOMINIO`, `ACME_EMAIL` | seu domínio e seu e-mail (para o certificado HTTPS) |
| `SMTP_*`, `MAIL_FROM` | dados do serviço de e-mail |
| `BRAPI_TOKEN` | painel da brapi |
| `ALERT_EMAIL` ou `ALERT_WEBHOOK_URL` | para onde vão os alertas |

> A chave privada do backup (`chave-privada-backup.txt`) **não vai para o servidor**. Guarde em dois lugares seguros, como um gerenciador de senhas e um pendrive guardado. Sem ela, os backups não abrem.

Guarde também uma cópia do `.env` num gerenciador de senhas. A `DATA_ENCRYPTION_KEYS` é indispensável: sem ela, os dados do banco e dos backups não podem ser lidos.

## 4. Subir

```bash
mkdir -p backups
docker compose up -d --build
docker compose ps          # db, app, caddy e backup "running"; migrate "exited (0)"
docker compose logs -f app # deve aparecer "servidor no ar"
```

## 5. Criar o administrador

```bash
docker compose run --rm app node scripts/create-admin.js --usuario seuusuario --email voce@seudominio.com.br --nome "Seu Nome"
```

Você recebe por e-mail um link de uso único, válido por 24 horas. Abra o link, crie a senha, entre e configure a verificação em duas etapas, que é obrigatória para administradores. Guarde os 10 códigos de recuperação.

Se o e-mail ainda não estiver funcionando, rode o mesmo comando com `-e SHOW_LINK=1` depois de `--rm`. O link aparece só no terminal.

## 6. Convidar as outras pessoas

Com `ALLOW_SIGNUP=false` (recomendado para uso da família), as pessoas entram por convite: no painel em `/admin`, vá em **Usuários** e depois em **Convidar usuário**. Cada pessoa recebe um link para criar a própria senha.

## Checklist de publicação

Marque cada item antes de considerar o sistema no ar.

**Servidor e rede**
- [ ] SSH só com chave, sem login de root, atualizações automáticas ligadas
- [ ] Firewall com só 22, 80 e 443 abertas
- [ ] O banco não responde de fora: `nc -zv SEU_IP 5432` precisa falhar
- [ ] `docker compose ps` sem serviço reiniciando

**HTTPS e headers**
- [ ] `http://seu-dominio` redireciona para `https://`
- [ ] SSL Labs (ssllabs.com/ssltest) com nota A ou A+
- [ ] securityheaders.com com nota A, mostrando CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy e Permissions-Policy
- [ ] Página inexistente mostra a página 404 simples, sem detalhes técnicos

**Contas**
- [ ] Administrador criado, com 2FA ligado e códigos de recuperação guardados
- [ ] "Esqueci a senha" envia o e-mail, o link funciona uma única vez e encerra as sessões abertas
- [ ] Cinco senhas erradas travam a conta por 15 minutos
- [ ] Sair e entrar de novo funciona; outra aba sem sessão vai para o login
- [ ] `ALLOW_SIGNUP` no valor que você quer (`false` = só convites)

**Dados e integrações**
- [ ] Um lançamento novo aparece em outro aparelho em até 1 minuto
- [ ] Cotações de cripto e da B3 funcionando (painel **Saúde do sistema**, em **Integrações**)
- [ ] `QUOTES_DAILY_LIMIT` combinado com o plano da brapi
- [ ] Alerta de cobrança configurado no provedor do servidor e no da brapi

**Backup e monitoramento**
- [ ] No painel **Saúde do sistema**, "Último backup" aparece como ok, minutos depois de subir
- [ ] Teste de restauração feito uma vez (veja `BACKUP-E-CHAVES.md`) e anotado
- [ ] Cópia dos backups fora do servidor configurada (`apos-backup.sh`)
- [ ] Alertas por e-mail ou webhook chegando: force 5 senhas erradas numa conta de teste
- [ ] Monitor externo de disponibilidade apontando para `https://seu-dominio/healthz` (por exemplo UptimeRobot)
- [ ] Chave privada do backup e cópia do `.env` guardadas fora do servidor

**Código**
- [ ] Repositório privado; `.env`, backups e chaves fora do git (o `.gitignore` já cuida disso)
- [ ] Dependabot e o fluxo `seguranca` do GitHub Actions ligados (já configurados em `.github/`)

## Atualizar o sistema depois

```bash
git pull
docker compose up -d --build      # as migrações rodam sozinhas antes do app subir
```

Para mudanças grandes, ligue o modo manutenção no painel antes e desligue depois.
