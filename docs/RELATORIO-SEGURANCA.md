# Relatório de segurança: controle financeiro

Data: 17/12/2026.

**Escopo:** o sistema inteiro, nas três formas em que ele existe:
- a versão hospedada no Claude;
- a versão em arquivo (`Controle financeiro.html`);
- a nova versão de produção, com servidor próprio, criada nesta entrega.

**Referências:** OWASP Top 10 (2021) e OWASP ASVS 4.0, nível 2.

## Resumo

A versão anterior rodava toda no navegador. Nada a ser corrigido em um único ponto resolveria isso: a senha protegia a tela, mas não os dados; não havia lugar para validar o que é gravado; e as chaves de API ficavam no navegador. Por isso a correção principal foi criar um **servidor próprio**, que assume:
- o login;
- as regras de acesso;
- a validação dos dados;
- as chaves das APIs;
- os logs.

O sistema que a pessoa usa continua o mesmo, com todas as telas e funções. Mudou só o lugar onde os dados ficam e quem decide o que pode.

**Testes:**
- 34 testes automáticos de segurança, todos passando;
- testes no navegador: cadastro, login, 2FA, painel, o sistema completo com dados reais, tentativa de XSS, expiração de sessão e saída;
- backup cifrado e restauração real;
- troca de chave de criptografia;
- regressão das versões antigas, sem erros.

## 1. Vulnerabilidades encontradas

| # | Gravidade | Onde | Problema |
|---|---|---|---|
| V1 | Alta | Todas as versões | O login era feito só no navegador. O hash da senha e o código de recuperação ficavam no mesmo armazenamento dos dados, ao alcance de quem tivesse acesso a eles, o que permitia tentar quebrar a senha fora do sistema. A espera depois de senhas erradas zerava ao recarregar a página. |
| V2 | Alta | Arquivo avulso | Os dados financeiros ficavam em texto puro no `localStorage`. Qualquer pessoa ou extensão com acesso ao navegador conseguia ler. |
| V3 | Alta | Todas | Faltava validação fora do navegador. Qualquer valor era aceito: negativo, data inexistente, texto enorme, campos inventados. |
| V4 | Média | Todas | **XSS pelo logo do cartão:** só o começo do `data:image/...` era conferido, e o valor entrava na página sem escape, dentro de `src="..."`. Uma cópia de segurança adulterada, restaurada pela pessoa, podia executar código na página. |
| V5 | Média | Arquivo avulso | O token da brapi era guardado no navegador e enviado no endereço da consulta (`?token=`). Ele ficava em histórico, cache e logs de proxy. |
| V6 | Média | Todas | Não havia 2FA, nem recuperação de senha por e-mail (só um código local), nem sessões no servidor que pudessem ser encerradas em outros aparelhos. |
| V7 | Média | Arquivo avulso e produção | Não havia Content-Security-Policy nem headers de segurança próprios. Os scripts embutidos no HTML impediam uma CSP rígida. |
| V8 | Média | Todas | Não havia registro de auditoria, alertas, painel administrativo nem perfis de acesso. |
| V9 | Média | Arquivo avulso | O backup era só manual, num JSON sem criptografia. |
| V10 | Baixa | Claude | Os links de "fontes" da busca na web aceitavam `http://` e não recusavam caracteres que quebram o atributo. |
| V11 | Baixa | Todas | O navegador chamava terceiros diretamente (Google Fonts, CoinGecko, brapi), expondo o IP e os hábitos de uso a esses serviços. |

Não foram encontrados senhas, tokens ou chaves escritos no código, nem no histórico entregue.

## 2. Correções aplicadas

### Versão de produção (servidor próprio)

**Autenticação e acesso (V1, V6)**
- **Senhas:** guardadas só com **Argon2id** (19 MiB, 2 passadas, parâmetros mínimos da OWASP).
- **Regras de senha:**
  - mínimo de 12 caracteres e máximo de 128;
  - lista de senhas óbvias recusadas;
  - a senha não pode conter o nome, o usuário ou o e-mail;
  - consulta opcional a senhas vazadas no Have I Been Pwned, de forma anônima: só 5 caracteres do hash saem do servidor.
- **Contas inexistentes:** quando a conta não existe, o servidor verifica a senha do mesmo jeito, para o tempo de resposta não revelar quais contas existem.
- **Sessão no servidor:** token aleatório de 256 bits. No banco fica só o hash dele. O cookie `__Host-sessao` é `HttpOnly`, `Secure` e `SameSite=Strict`.
  - Expira após **30 minutos sem uso** e em **12 horas** no máximo.
  - A sincronização automática não conta como uso: se a pessoa sair de perto, a tela volta sozinha para o login.
  - O token é trocado a cada login, a cada passagem pelo 2FA e a cada troca de senha, o que evita a fixação de sessão.
- **Saída:**
  - "Sair" encerra a sessão no servidor.
  - A pessoa vê onde a conta está aberta e pode encerrar cada sessão ou todas as outras de uma vez.
  - Trocar a senha encerra as outras sessões.
- **Recuperação de senha por e-mail:**
  - O token tem 256 bits, vale 30 minutos e funciona uma única vez; pedir um link novo invalida o anterior.
  - O token vai depois do `#` do endereço, então não aparece em logs nem no `Referer`, e é apagado da barra de endereço assim que a página abre.
  - A resposta é a mesma, e no mesmo tempo, exista ou não a conta.
  - Ao trocar a senha por esse caminho, todas as sessões caem e a pessoa recebe um aviso por e-mail.
- **Força bruta:**
  - Limite de pedidos por IP no login: 10 por minuto e 60 por hora.
  - Depois de 5 senhas erradas, a conta trava por 15 minutos, com tempo crescente até 24 horas. Contas inexistentes travam do mesmo jeito, para não revelar quais existem.
  - O IP é bloqueado depois de 30 falhas em 15 minutos.
  - Há limites também para o 2FA, o cadastro, o "esqueci a senha" e a redefinição.
- **2FA (TOTP)**, compatível com Google Authenticator, Microsoft Authenticator e similares:
  - **obrigatório para administradores;**
  - o segredo fica cifrado no banco;
  - o mesmo código não pode ser reusado;
  - depois de 5 códigos errados, é preciso entrar de novo;
  - há 10 códigos de recuperação de uso único, guardados só como hash.
- **Perfis:** "usuário" e "administrador". As rotas administrativas respondem 404 para quem não é administrador com 2FA, como se não existissem, e a tentativa fica registrada.
- **Dados de cada um:**
  - O usuário de cada pedido vem **sempre da sessão**, nunca do pedido. Todas as consultas filtram por esse usuário.
  - Os caminhos de dados passam por uma lista fechada: um caminho com `../`, o id de outra pessoa ou outro caminho fora da lista é recusado.
  - Testado com troca de ids, caminhos, cabeçalhos e corpo.

**Painel administrativo (`/admin`)**
- **Saúde do sistema:**
  - banco e tempo de resposta;
  - último backup;
  - alertas abertos;
  - falhas das últimas 24 horas;
  - erros do servidor;
  - sessões ativas;
  - conferência do registro de auditoria;
  - integrações, uso das APIs e situação do e-mail.
- **Usuários:**
  - convidar;
  - bloquear (a pessoa sai na hora) e desbloquear;
  - encerrar sessões;
  - mudar o papel;
  - zerar o 2FA de quem perdeu o celular.
  - O administrador não consegue bloquear a si mesmo nem rebaixar o próprio papel.
- **Registro de ações:** com filtros, e **Falhas**, agrupadas por tipo, IP e conta.
- **Alertas:** listar e resolver.
- **Modo manutenção:** só administradores entram.
- **Registro das ações:** cada ação administrativa é registrada com quem fez, quando, o IP, o **valor anterior** e o **valor novo**.
- **Sem senha mestra nem acesso escondido:** o primeiro administrador é criado pelo terminal do servidor, com um link de uso único, e o 2FA é obrigatório no primeiro acesso.
- **Sem acesso aos dados financeiros:** o administrador **não vê** os dados financeiros das pessoas. Eles ficam cifrados e nenhuma rota administrativa os lê.

**APIs, chaves e segredos (V5, V11)**
- **Chaves das APIs:** as chaves da brapi e do CoinGecko ficam só em variáveis de ambiente do servidor. O token da brapi vai no cabeçalho `Authorization`, nunca na URL, e um teste confere que ele não aparece em nenhuma resposta.
- **Arquivos de configuração:** há um `.env.example` sem valores, e o `.gitignore` exclui `.env`, backups, chaves e dumps (conferido com `git add`).
- **Proteção contra SSRF:** o servidor só chama endereços fixos, os códigos de ativos são validados por formato e o servidor não segue redirecionamentos.
- **Custos das APIs:**
  - limite diário de chamadas (`QUOTES_DAILY_LIMIT`), com alerta em 80% e em 100%;
  - cache de 1 minuto para cripto e de 5 minutos para a B3;
  - limite por usuário.
- **Navegador sem terceiros:** a fonte Inter fica no próprio servidor, e a CSP só permite conexões com o próprio site.
- **CORS:** o servidor não habilita CORS. Só o próprio site consegue chamar a API, e além disso há a checagem de origem e do token CSRF.

**Banco de dados e dados financeiros (V2, V3, V9)**
- **Rede:** o PostgreSQL fica numa rede interna do Docker, **sem porta publicada**.
- **Três usuários com permissões mínimas:**
  - `cf_owner`, dono das tabelas, usado só nas migrações;
  - `cf_app`, que lê e grava, mas na auditoria **só insere**, e não cria tabelas;
  - `cf_backup`, que só lê e registra o backup.
- **Consultas parametrizadas:** todas, sem texto do usuário montado no SQL. Testado com injeções no login, na busca e nos filtros.
- **Validação no servidor de tudo o que é gravado:**
  - valores, de 0,01 a 10 bilhões;
  - datas que existem no calendário;
  - mês, dia de 1 a 31, tamanho dos textos e formato dos ids;
  - imagens: só PNG, JPEG ou WEBP de verdade, com o conteúdo conferido, e nunca SVG;
  - links, que precisam ser `https://`;
  - caracteres de controle e endereços `javascript:` são recusados;
  - campos `__proto__` e `constructor` são recusados, contra poluição de protótipo;
  - limites de tamanho e de profundidade;
  - cota por conta.
- **Criptografia em repouso:** os dados financeiros são cifrados com **AES-256-GCM**, com o texto cifrado amarrado ao dono e ao caminho. Copiar a linha de outra pessoa não abre. Há um script para trocar a chave.
- **Credenciais bancárias:** o sistema não pede nem guarda senhas de bancos, corretoras ou cartões.
- **Backup:**
  - automático e diário, cifrado com **age** para uma chave pública; a chave privada fica fora do servidor;
  - registrado no banco e com alerta quando atrasa ou falha;
  - restauração testada e documentada.
- **Ambientes:** desenvolvimento, teste e produção têm bancos e `.env` separados. O script de testes se recusa a rodar fora do banco `financas_teste`.

**Proteção do site (V4, V7, V10)**
- **HTTPS:** obrigatório, com o Caddy, que emite o certificado e redireciona HTTP para HTTPS. Em produção, o servidor também recusa subir com `APP_ORIGIN` sem `https://`.
- **Headers de segurança:**
  - CSP com `script-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'none'` e `form-action 'self'`;
  - HSTS por 2 anos;
  - `X-Content-Type-Options: nosniff`;
  - `X-Frame-Options: DENY`;
  - `Referrer-Policy: no-referrer`;
  - `Permissions-Policy`;
  - COOP e CORP;
  - sem `X-Powered-By`.
- **Sem script embutido:** o sistema foi separado em arquivos `.js` para não depender de script dentro do HTML, o que permite a CSP rígida acima. Testado no navegador: nenhuma violação de CSP.
- **XSS:**
  - logo do cartão corrigido;
  - links das fontes corrigidos;
  - as telas novas montam a página com `textContent`, nunca com `innerHTML`.
  - Testado no navegador com `<img onerror>` e `<svg onload>` em todos os textos que aparecem na tela (descrições, categorias, cartões, metas, notas e cotações): nada foi executado.
- **CSRF:**
  - cookie `SameSite=Strict`;
  - a origem precisa ser a do site;
  - o token `__Host-csrf` precisa vir no cabeçalho, em todo pedido que muda algo.
- **Limites de tamanho:** 16 KB nas rotas de login, 1 MB por documento e 25 MB na importação da cópia. O Caddy também corta acima de 26 MB.
- **Erros:** nenhuma pilha de erro, segredo ou estrutura interna aparece para a pessoa. Ela vê uma mensagem simples e um código, e o detalhe fica só no log do servidor. Há páginas próprias para 401, 403, 404, 500 e manutenção.
- **Modo debug:** não existe; `NODE_ENV=production` liga as proteções extras.

**Logs, monitoramento e alertas (V8)**
- **O que fica registrado:**
  - login, falha de login, 2FA e falha de 2FA;
  - pedido de recuperação, redefinição e troca de senha;
  - mudanças na conta e no 2FA;
  - sessões encerradas;
  - exclusões de dados, exportação e importação;
  - acessos negados e limites estourados;
  - todas as ações administrativas.
- **O que nunca entra nos logs:** senha, token, cookie, chave nem valores financeiros. Um filtro automático tira esses campos.
- **Proteção do registro:**
  - o app não consegue alterar nem apagar a auditoria (sem permissão), e há um gatilho que impede alteração até pelo dono das tabelas;
  - cada linha leva o hash da anterior, então qualquer alteração por fora quebra a corrente;
  - a corrente é conferida de hora em hora e pelo painel;
  - testado: o app recebeu "permission denied", e uma alteração feita por um superusuário foi detectada.
- **Alertas** (no painel, e por e-mail ou webhook, no máximo um a cada 30 minutos por tipo):
  - força bruta;
  - 5 erros do servidor em 10 minutos;
  - integração falhando 3 vezes seguidas;
  - token da brapi recusado;
  - comportamento suspeito: 20 pedidos recusados do mesmo IP em 5 minutos;
  - uso alto das APIs;
  - backup atrasado ou com falha;
  - auditoria alterada.

**Dependências e publicação**
- **Dependências:** só 5 diretas (express, pg, @node-rs/argon2, nodemailer e qrcode), todas mantidas. `npm audit` não acha nenhuma vulnerabilidade. O lockfile está versionado e a imagem é instalada com `npm ci`.
- **Atualização:** o Dependabot fica semanal para npm e imagens Docker, e o GitHub Actions roda `npm audit` e os testes a cada mudança e toda semana.
- **Imagem Docker:** só dependências de produção, usuário sem privilégios, sistema de arquivos só leitura, `cap_drop: ALL`, `no-new-privileges` e logs com limite de tamanho.

### Versões antigas (Claude e arquivo avulso)

- Corrigidos o XSS do logo e os links das fontes.
- O site no Claude foi atualizado com essas correções.
- O resto das limitações dessas versões é próprio de rodar só no navegador (veja Pendências).

## 3. Pontos pendentes

Itens que não puderam ser feitos ou testados aqui, ou que ficam para uma próxima etapa:

1. **Subir de verdade no Docker:** o ambiente onde o trabalho foi feito não tem acesso ao Docker Hub. O `docker-compose.yml` foi validado (`docker compose config`), e o servidor, o banco, o backup e a restauração foram testados direto no PostgreSQL 16, mas as imagens só vão ser construídas no seu servidor. Na primeira subida, rode `docker compose run --rm caddy caddy validate --config /etc/caddy/Caddyfile`.
2. **Chamadas reais a serviços de fora:** a brapi, o CoinGecko, o SMTP e o Have I Been Pwned foram testados com respostas simuladas, porque a rede daqui é bloqueada. Confira no painel **Saúde do sistema** depois de configurar.
3. **Nasdaq:** não aparece na versão com servidor, porque antes vinha da busca na web do Claude. Dá para ligar com uma API de cotações dos EUA.
4. **Cópia dos backups fora do servidor:** o gancho `apos-backup.sh` está pronto, mas precisa do destino configurado. Sem isso, os backups ficam no mesmo servidor.
5. **Estilos inline:** a CSP ainda permite `style-src 'unsafe-inline'`, porque o sistema usa estilos dentro dos elementos. Os scripts já estão bloqueados, que é o que mais importa contra XSS.
6. **Limites de pedidos em memória:** funcionam com um servidor só. Se um dia rodar com mais de um, passe para o Redis.
7. **Troca de e-mail:** pede a senha e avisa o e-mail antigo, mas não confirma o novo por link.
8. **Exclusão da própria conta pela pessoa:** não implementada (LGPD). Hoje o administrador bloqueia.
9. **Retenção dos logs:** sem envio para um serviço externo imutável. Um superusuário do banco ainda conseguiria apagar a tabela inteira; a corrente de hashes detecta alteração, mas não um apagamento total.
10. **Idiomas:** as telas novas (login, conta e administração) estão só em português.
11. **Teste de invasão por terceiros e notas externas:** ainda não feitos; as notas do SSL Labs e do securityheaders.com só saem com o domínio no ar.
12. **Versões antigas:** a versão no Claude e o arquivo avulso continuam sem criptografia própria dos dados e com login só no navegador. Não devem ser usados como produção.

## 4. Variáveis de ambiente necessárias

Os valores reais ficam só no `.env` do servidor. O modelo é o `.env.example`.

| Variável | Obrigatória | Para quê |
|---|---|---|
| `DOMINIO` | sim | domínio público (o app usa `https://DOMINIO` como origem) |
| `ACME_EMAIL` | sim | e-mail para o certificado HTTPS |
| `POSTGRES_SUPER_PASSWORD` | sim | superusuário do banco (só para manutenção e restauração) |
| `CF_OWNER_PASSWORD` | sim | dono das tabelas (migrações) |
| `CF_APP_PASSWORD` | sim | usuário do app, com permissões mínimas |
| `CF_BACKUP_PASSWORD` | sim | usuário do backup, só leitura |
| `DATA_ENCRYPTION_KEYS` | sim | chaves de 32 bytes no formato `id:base64`, separadas por vírgula |
| `DATA_ENCRYPTION_KEY_ID` | sim | id da chave ativa |
| `BACKUP_AGE_RECIPIENT` | sim | chave **pública** age dos backups |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | recomendada | e-mails de recuperação, convites e alertas |
| `BRAPI_TOKEN` | opcional | cotações da B3 |
| `COINGECKO_API_KEY` | opcional | chave demo do CoinGecko (sem ela, usa o acesso público) |
| `QUOTES_DAILY_LIMIT` | opcional (500) | limite diário de chamadas às APIs de cotação |
| `ALERT_EMAIL`, `ALERT_WEBHOOK_URL` | recomendada | para onde vão os alertas (o webhook precisa ser `https://`) |
| `ALLOW_SIGNUP` | opcional (`false`) | cadastro aberto; com `false`, só por convite |
| `SESSION_IDLE_MINUTES`, `SESSION_MAX_HOURS` | opcional (30 / 12) | tempo da sessão |
| `CHECK_PWNED_PASSWORDS` | opcional (`true`) | recusar senhas vazadas |
| `BACKUP_KEEP_DAYS`, `BACKUP_HOUR`, `BACKUP_MAX_AGE_HOURS` | opcional (30 / 3 / 26) | retenção, horário e alerta de backup |
| `LOG_LEVEL` | opcional (`info`) | `info`, `aviso` ou `erro` |

O Compose monta sozinho a `DATABASE_URL`, a `MIGRATE_DATABASE_URL`, o `TRUST_PROXY=1`, o `NODE_ENV=production` e o `APP_ORIGIN`.

## 5. Checklist para publicação no domínio

Está em `docs/PUBLICACAO.md`, com o passo a passo completo: servidor, DNS, `.env`, subida, criação do administrador e a lista de conferência de HTTPS, headers, contas, integrações, backup, alertas e código.

## 6. Backup, restauração e revogação de chaves

Estão em `docs/BACKUP-E-CHAVES.md`:
- como o backup funciona e como copiar para fora do servidor;
- restauração passo a passo, com teste mensal;
- troca de cada chave e senha: dados, banco, APIs, SMTP e age;
- encerramento de todas as sessões em emergência;
- o que fazer se o `.env` vazar.

## 7. Recomendações futuras

1. Configurar a cópia dos backups fora do servidor e um monitor externo de disponibilidade em `/healthz`.
2. Mandar os logs para um serviço externo, com retenção definida, e exportar todo dia o último hash da auditoria para fora do banco.
3. Adicionar login com passkeys (WebAuthn), mais forte que o código do celular.
4. Confirmar o e-mail novo por link e permitir que a pessoa exclua a própria conta. Escrever uma política de privacidade (LGPD).
5. Adicionar análise de código (CodeQL) e varredura das imagens (Trivy) no GitHub Actions.
6. Instalar o `fail2ban` para o SSH e fazer revisões trimestrais de acesso: quem é administrador e quais sessões estão abertas.
7. Contratar um teste de invasão antes de abrir o cadastro para pessoas de fora da família.
8. Trocar a chave de dados e as senhas do banco uma vez por ano, e testar a restauração do backup todo mês.

## Anexo A: OWASP Top 10 (2021)

| Item | Como foi tratado | Testado |
|---|---|---|
| A01 Controle de acesso | usuário vem da sessão; caminhos em lista fechada; `WHERE usuario_id`; admin com 404 | sim (troca de ids, caminhos, sessões, admin) |
| A02 Falhas de criptografia | HTTPS e HSTS; Argon2id; AES-256-GCM com dono e caminho; 2FA cifrado; backup com age | sim |
| A03 Injeção | SQL parametrizado; validação no servidor; CSP; escape e `textContent` | sim (SQL e XSS) |
| A04 Design inseguro | papéis mínimos no banco; admin sem acesso aos dados; sem senha mestra; limites | sim |
| A05 Configuração | headers; sem debug; erros genéricos; container só leitura; rede interna | sim |
| A06 Componentes vulneráveis | 5 dependências; `npm audit` sem nada; Dependabot | sim |
| A07 Autenticação | senha de 12+ caracteres, vazadas recusadas, bloqueio, 2FA, expiração e troca de token | sim |
| A08 Integridade | auditoria encadeada; lockfile e `npm ci`; nenhum script de CDN | sim |
| A09 Logs e monitoramento | auditoria completa; alertas; painel de saúde | sim |
| A10 SSRF | endereços fixos; parâmetros validados; sem seguir redirecionamentos | sim |

## Anexo B: OWASP ASVS nível 2, resumo por capítulo

| Capítulo | Situação |
|---|---|
| V1 Arquitetura | atendido: separação navegador e servidor, menor privilégio no banco, segredos fora do código |
| V2 Autenticação | atendido: 2.1 (senhas), 2.2 (força bruta, avisos), 2.5 (recuperação), 2.7 e 2.8 (TOTP); passkeys ficam como recomendação |
| V3 Sessão | atendido: token aleatório, cookie `__Host-` HttpOnly, Secure e SameSite, expiração por inatividade e absoluta, encerramento global |
| V4 Controle de acesso | atendido: verificação no servidor em cada rota, administrador separado, 404 para quem não tem acesso |
| V5 Validação e codificação | atendido: validação de tipos e intervalos, proteção contra poluição de protótipo, SQL parametrizado, CSP |
| V6 Criptografia | atendido: AES-256-GCM, Argon2id, aleatoriedade criptográfica, troca de chave documentada e testada |
| V7 Erros e logs | atendido, com a pendência da retenção externa |
| V8 Proteção de dados | atendido: dados cifrados, `no-store` na API, nada sensível em logs; a exclusão da própria conta fica pendente |
| V9 Comunicação | atendido: TLS com Caddy e HSTS; o banco em rede interna dispensa TLS dentro do servidor |
| V10 Código malicioso | atendido: nenhuma dependência de CDN, dependências mínimas e auditadas |
| V11 Lógica de negócio | atendido: limites por usuário, cota de dados, limite diário de APIs |
| V12 Arquivos | atendido: só imagens conferidas pelo conteúdo, nunca SVG; importação validada inteira antes de gravar |
| V13 API | atendido: JSON com tipo correto, CSRF, limites de tamanho, sem CORS |
| V14 Configuração | atendido: imagem mínima, headers, ambientes separados, `.env` fora do git; a verificação das notas externas fica para depois da publicação |

## Anexo C: testes executados

**Testes automáticos** (`cd server && npm test`): 34 de 34 passando.

- **Login e senha:**
  - cookies;
  - CSRF (sem cabeçalho, token errado, outra origem);
  - cadastro com confirmação de e-mail e link de uso único;
  - senha só em Argon2id;
  - força bruta (conta existente e inexistente);
  - limite por IP;
  - injeção de SQL;
  - entradas inválidas e corpo grande;
  - saída;
  - expiração por inatividade e absoluta;
  - sessões em segundo plano;
  - encerrar outras sessões e tentar encerrar a sessão de outra pessoa;
  - recuperação de senha (mesma resposta, uso único, expiração, queda das sessões);
  - 2FA (ativação, código repetido, 5 erros, código de recuperação);
  - troca de senha.
- **Dados:**
  - gravar, mesclar, apagar e sincronizar;
  - isolamento entre usuários, com 8 tipos de caminho malicioso;
  - criptografia no banco amarrada ao dono;
  - 20 tipos de dado inválido e poluição de protótipo;
  - HTML guardado como texto;
  - exportação e importação registradas;
  - cotações (endereço fixo, validação, limite diário, alerta).
- **Administração:**
  - usuário comum sem acesso;
  - admin sem ver dados financeiros;
  - bloquear e desbloquear com antes e depois;
  - encerrar sessões, mudar papel, convite;
  - modo manutenção;
  - filtros com injeção;
  - auditoria sem alteração, e alteração detectada;
  - alertas;
  - permissões do backup;
  - token da brapi só no cabeçalho.

**No navegador (Chrome):**
- convite de administrador, criação de senha, 2FA obrigatório com QR code e códigos, todas as abas do painel;
- cadastro e confirmação de e-mail;
- o sistema completo com os dados reais: as 11 telas, sem erro e sem violação de CSP;
- tentativa de XSS em todos os textos: nada foi executado;
- lançamento novo gravado no servidor e desfeito com Ctrl+Z;
- tela bloqueada com senha errada e depois certa;
- sessão expirada voltando sozinha para o login;
- saída.

**Infraestrutura:**
- backup cifrado e restaurado num banco novo, com números, auditoria, decifragem e permissões conferidos;
- troca da chave de dados (48 documentos e 1 segredo de 2FA);
- servidor em modo produção (HSTS e `upgrade-insecure-requests` ligados);
- `docker compose config` válido.

**Regressão das versões antigas:** faturas e importação, brapi, menus, gráficos, layout e desfazer, todos sem erros.
