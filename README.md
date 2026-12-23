# Controle financeiro

Controle financeiro pessoal: receitas, despesas, cartões e faturas, parcelamentos, assinaturas, orçamento, metas, investimentos (B3 pela brapi, cripto pelo CoinGecko) e insights. Interface em português, inglês e espanhol.

## Linguagens

- **HTML e CSS** para a estrutura e o visual.
- **JavaScript puro** (sem framework e sem bibliotecas externas) para toda a lógica.
- **Python 3** só no `build.py`, que junta as partes num arquivo final.
- **TSV** (texto separado por tabulação) no dicionário de tradução.
- **Node.js 22** (Express) no servidor de produção, com **PostgreSQL 16** (VPS) ou **MySQL/MariaDB** (hospedagem Hostinger) como banco.
- **Docker Compose** e **Caddy** para publicar no domínio com HTTPS.

## Estrutura

```
controle-financeiro/
├── build.py                  junta as partes de src/ e gera dist/
├── src/
│   ├── a1.html               início do HTML: <head>, estilos base, menu lateral e topo
│   ├── a2.html               estilos das páginas e telas Visão geral, Receitas, Despesas
│   ├── a3.html               demais telas, Configurações, diálogos, login e estilos extras
│   ├── icons.html            ícones (sprite SVG, desenhos da biblioteca Lucide)
│   ├── b1.js                 utilitários, estado, formatação e acesso aos dados
│   ├── b2.js                 desenho geral da tela e navegação
│   ├── b3.js                 Insights
│   ├── b4.js                 Visão geral, Receitas, Despesas, Assinaturas, Parcelamentos
│   ├── b5.js                 Cartões e faturas, Orçamento, Metas
│   ├── b6.js                 Investimentos, cotações (brapi, CoinGecko e busca na web)
│   ├── b7.js                 formulários e diálogos de lançamento
│   ├── b7a.js                configurações, contas e senha, bancos, tutoriais, importação de CSV, foto
│   ├── bg.js                 gráficos com opções, personalizar layout das telas, desfazer
│   ├── bi.js                 camada de tradução (inglês e espanhol)
│   ├── b8.js                 ligação dos botões, menu e inicialização (termina o HTML)
│   ├── i18n.tsv              dicionário: português, inglês e espanhol
│   ├── local.tpl             troca o banco de dados do Claude pelo localStorage na versão em arquivo
│   └── srv.js                troca o banco de dados do Claude pela API do servidor na versão de produção
├── dist/
│   ├── site-claude.html      versão que roda como artefato no Claude
│   └── Controle financeiro.html   versão em arquivo, que roda em qualquer navegador
├── servidor-hostinger/       o mesmo servidor adaptado para a hospedagem Node.js da Hostinger (MySQL)
│   ├── server.js             entrada: cria as tabelas e sobe o site
│   ├── src/                  rotas, segurança, auditoria e banco (mysql2)
│   ├── public/               telas; o sistema é montado pelo build.py
│   └── test/                 36 testes automáticos (npm test, com MySQL/MariaDB local)
├── ferramentas/
│   └── gerar-variaveis.html  monta as variáveis de ambiente da Hostinger no seu navegador
├── server/                   servidor de produção para VPS (Node.js + PostgreSQL)
│   ├── src/                  rotas de login, conta, dados, cotações e administração; segurança; auditoria
│   ├── migrations/           estrutura do banco e permissões mínimas
│   ├── scripts/              migrar, criar administrador, conferir auditoria, trocar chave de dados
│   ├── public/               telas (login, conta, administração, erros) e o sistema montado pelo build.py
│   ├── test/                 34 testes automáticos de segurança (npm test)
│   └── Dockerfile
├── deploy/                   banco (papéis), backup cifrado e Caddy (HTTPS)
├── docs/                     relatório de segurança, publicação no domínio, backup e chaves
├── docker-compose.yml        sobe tudo: banco, migrações, app, Caddy e backup
└── .env.example              variáveis de ambiente, sem valores reais
```

Os arquivos de `src/` são **pedaços** de um único HTML, não arquivos independentes. Por isso `b1.js` começa com `<script>` e `b8.js` termina com `</body></html>`, e o VS Code pode marcar erros nesses pontos. A validação de JavaScript está desligada em `.vscode/settings.json` por esse motivo.

## Como trabalhar no VS Code

1. Abra a pasta `controle-financeiro` no VS Code (Arquivo > Abrir pasta).
2. Edite os arquivos em `src/`.
3. No terminal do VS Code, rode `python build.py` (ou `python3 build.py`). Ele regenera os dois arquivos de `dist/` e o sistema em `server/public/` e `servidor-hostinger/public/`.
4. Para testar, abra `dist/Controle financeiro.html` no navegador, ou use a extensão Live Server (recomendada em `.vscode/extensions.json`).

## As três versões

| | `site-claude.html` | `Controle financeiro.html` | Servidor (`server/`) |
|---|---|---|---|
| Onde roda | Só como artefato dentro do Claude | Qualquer navegador | No seu domínio, com HTTPS |
| Login | Conta do Claude + senha local | Senha local (só trava a tela) | Servidor: Argon2id, 2FA, sessões |
| Onde os dados ficam | Área privada da conta do Claude | `localStorage` do navegador, sem criptografia | PostgreSQL, cifrados com AES-256-GCM |
| Cotações da B3 | Conector Brapi do Claude | API da brapi direto, com token no navegador | Servidor chama a brapi; o token fica no servidor |
| Cripto | Conector CoinGecko do Claude | API pública do CoinGecko | Servidor chama o CoinGecko |
| Nasdaq | Busca na web feita pelo Claude | Não disponível | Não disponível |
| Para produção | Não | Não | **Sim** |

Para publicar no domínio, siga `docs/PUBLICACAO.md`. O que foi feito na segurança está em `docs/RELATORIO-SEGURANCA.md`.

Aberto fora do Claude, o `site-claude.html` mostra a mensagem para entrar na conta do Claude, porque depende de `window.claude` (banco de dados, usuário, conectores e busca na web). Para uso fora do Claude, a versão certa é `Controle financeiro.html`.

## Segurança

As versões `site-claude.html` e `Controle financeiro.html` continuam com as limitações de rodar só no navegador: a senha delas trava a tela, mas não cifra os dados, e na versão em arquivo tudo fica em texto no `localStorage`. **Para uso em produção, use o servidor.**

O servidor resolve isso: login e regras no servidor, dados cifrados, 2FA, auditoria, painel administrativo e backups cifrados. O relatório completo, com o que foi encontrado, corrigido e o que ainda falta, está em `docs/RELATORIO-SEGURANCA.md`.

## Servidor: rodar e testar no seu computador

Precisa de Node.js 22 e PostgreSQL 16.

1. Crie os papéis do banco com `deploy/postgres/01-papeis.sh` (ou os comandos SQL de dentro dele).
2. Em `server/`, copie `.env.teste.example` para `.env.teste` e preencha.
3. `cd server && npm ci && npm test` recria o banco de testes e roda os 34 testes de segurança.
4. Para usar no navegador: crie `server/.env` com as variáveis de `.env.example` (com `APP_ORIGIN=http://localhost:3000` e `NODE_ENV=development`), rode `npm run migrate` e depois `npm start`. Sem SMTP, os e-mails vão para `server/var/outbox/`.

## Atualizar o site na Hostinger

1. Mude o que quiser (veja a tabela abaixo) e rode `python build.py`.
2. Ele gera `dist/controle-financeiro-hostinger.zip`, já pronto, sem nada secreto dentro.
3. No hPanel, abra o Gerenciador de Arquivos do site **financas.techassessor.com.br**, entre em `public_html` e envie esse zip.
4. Peça ao Claude: "subi o zip, faça o deploy". Ele publica pelo conector da Hostinger e confere o log. Os dados do banco e as variáveis de ambiente continuam como estão.

| O que mudar | Onde mexer |
|---|---|
| Telas do sistema (lançamentos, gráficos, menus, cores, textos) | `src/` (a1.html, a2.html, a3.html e os .js); o build.py monta tudo |
| Telas de entrada, conta, administração, instalação, erros | `servidor-hostinger/public/pages/*.html` e `servidor-hostinger/public/static/paginas.css` (e os .js com o mesmo nome) |
| Regras do servidor (login, segurança, banco) | `servidor-hostinger/src/` — rode os testes (`npm test`) antes de subir |

Cuidados: o servidor só aceita scripts em arquivos `.js` do próprio site (nada de `<script>` dentro do HTML) e só carrega fontes e imagens do próprio site. Uma fonte ou imagem de outro endereço precisa ser baixada para `servidor-hostinger/public/static/`.
