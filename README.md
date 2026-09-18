# Samuel Jordesson — portfólio

React + Vite no front, funções serverless da Vercel em `api/` e MySQL (Hostinger) pros projetos e posts.

```
api/projects.js   GET /api/projects  (público)
api/posts.js      GET /api/posts     (público)
api/login.js      POST /api/login    (senha do painel → token)
api/admin.js      criar/editar/apagar projetos e posts (precisa do token)
db/schema.sql     tabelas projects e posts
db/setup.js       cria as tabelas e insere os exemplos (npm run db:setup)
src/admin/        painel em /meuadmin
src/pages/        páginas do site
```

## Rodar localmente

```bash
npm install
npm run dev     # site + API + painel, lendo o banco do .env
```

Abra http://localhost:5173 (site) e http://localhost:5173/meuadmin (painel).

## Painel (/meuadmin)

Entre com a senha `ADMIN_PASSWORD` do `.env`. Lá dá pra criar, editar, apagar e deixar como rascunho
projetos e posts. O texto aceita: linha em branco = parágrafo, `## Título`, `- item` e `![descrição](link)`.
A imagem de capa é um link (https://…) — suba a imagem em qualquer lugar (ex: File Manager da Hostinger) e cole o link.

## Banco de dados (Hostinger)

- Host: `srv1939.hstgr.io` · banco e usuário `u558374261_bancosjnewpot`.
- Em hPanel → **Bancos de Dados → MySQL Remoto**, o acesso precisa estar liberado pra **qualquer host (`%`)**,
  porque a Vercel não tem IP fixo.
- `npm run db:setup` cria as tabelas (só insere exemplos se estiverem vazias).

## Deploy na Vercel

1. Suba o projeto pro GitHub (o `.env` fica de fora pelo `.gitignore`).
2. Na Vercel: **Add New → Project** e importe o repositório. Ela detecta o Vite sozinha.
3. Em **Settings → Environment Variables**, cadastre as 7 variáveis do `.env`:
   `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `ADMIN_PASSWORD`, `ADMIN_SECRET`.
4. Faça o deploy. O que você publica no painel aparece no site em até ~10 segundos (cache da API).
