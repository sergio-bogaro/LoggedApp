# Logged App

Frontend do [Logged](https://github.com/sergio-bogaro/Logged), um tracker pessoal de filmes,
séries, animes, mangás, jogos, livros e músicas.

A aplicação é uma SPA em React que conversa com a
[LoggedApi](https://github.com/sergio-bogaro/LoggedApi). Ela inclui:

- biblioteca por tipo de mídia, com progresso, notas, reviews e status;
- favoritos, backlog, logs e visualizações personalizadas;
- busca de títulos e integração com provedores externos;
- importação de históricos e fila de revisão;
- estatísticas e gráficos da biblioteca;
- onboarding com preferências, chaves de busca e conexão de bibliotecas externas;
- temas claro/escuro e interface em português e inglês.

## Stack

| Tecnologia | Uso |
|---|---|
| React 19 + TypeScript | Interface |
| Vite 7 | Dev server e build |
| Tailwind CSS 4 | Estilos |
| shadcn/ui (new-york) + Radix | Componentes |
| TanStack Query | Estado de servidor |
| Redux Toolkit | Estado de cliente (auth e preferências) |
| React Router 7 | Rotas |
| i18next | Internacionalização |
| Chart.js | Gráficos |

## Requisitos

- **Node.js 22 LTS** (o Docker usa `node:22-alpine`) e `npm`;
- para desenvolvimento local, a **API rodando** em `http://localhost:8000`.

Se você só quer usar o Logged, não precisa rodar este projeto separadamente: o compose da
raiz sobe frontend e backend juntos. Veja o [README principal](https://github.com/sergio-bogaro/Logged) para subir o projeto
completo com Docker.

## Rodar localmente

### 1. Instale as dependências

```bash
cd LoggedApp
npm ci
```

Use `npm ci` para respeitar o `package-lock.json`. Se estiver desenvolvendo e alterar
dependências, `npm install` também funciona.

### 2. Configure a URL da API (opcional)

```bash
cp .env.example .env
```

No Windows:

```powershell
Copy-Item .env.example .env
```

O conteúdo padrão é:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Se o arquivo não existir, o código usa `http://localhost:8000` como fallback.

### 3. Suba a API

Em outro terminal, a partir da pasta `Logged` (que contém `LoggedApp` e `LoggedApi`, um
nível acima deste projeto):

```bash
docker compose up -d --build api
```

Subir apenas o serviço `api` evita ocupar a porta 5173 com o container do frontend. Se
preferir rodar a API sem Docker, siga o
[README da API](https://github.com/sergio-bogaro/LoggedApi/blob/master/README.md).

> Se você clonou apenas o repositório do frontend, será preciso subir a API separadamente
> (pelo README acima) ou clonar o [repositório principal](https://github.com/sergio-bogaro/Logged).

### 4. Suba o frontend

```bash
npm run dev
```

Acesse **http://localhost:5173**. O Vite recarrega a página automaticamente ao salvar
arquivos.

## Rodar com Docker

Na raiz do **repositório principal Logged** (que contém `LoggedApp` e `LoggedApi`):

```bash
docker compose up -d --build
```

Ou, usando as imagens publicadas:

```bash
docker compose -f deploy/docker-compose.yml up -d
```

Se você clonou apenas este repositório, use a seção de build local com a API rodando
separadamente; o compose do projeto completo está no
[repositório principal](https://github.com/sergio-bogaro/Logged).

O `Dockerfile` tem dois estágios:

1. **build** — `node:22-alpine`, `npm ci` e `npm run build`;
2. **runtime** — `nginx:alpine` servindo o `dist/` e fazendo proxy de `/api`, `/auth`,
   `/uploads` e `/docs` para o serviço `api`.

No build, `VITE_API_BASE_URL` fica **vazio**, então as chamadas usam URLs relativas
(`/api/...`) e o Nginx resolve a API na rede interna do Docker. Isso mantém tudo na mesma
origem, sem CORS.

> Variáveis `VITE_*` são embutidas no bundle e ficam visíveis no navegador. Nunca coloque
> chaves de API nelas. TMDB e IGDB são configurados no backend ou pelo usuário dentro do app.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o Vite em `http://localhost:5173` |
| `npm run build` | Typecheck (`tsc -b`) e build de produção em `dist/` |
| `npm run preview` | Serve o `dist/` (rode `npm run build` antes) em `http://localhost:4173` |
| `npm run lint` | Roda ESLint com correção automática (`--fix`) |
| `npx tsc -b` | Apenas o typecheck |
| `npx eslint .` | Apenas a checagem de lint, sem corrigir |
| `npm test` | Roda Vitest uma vez |
| `npm run test:watch` | Vitest em modo watch |
| `npm run test:coverage` | Vitest com cobertura (utils, lib, store, hooks e estatísticas) |
| `npm run test:e2e` | Playwright com API mockada (Chromium) |
| `npm run test:e2e:ui` | Playwright em modo interativo |
| `npm run test:e2e:real` | Smoke opcional contra uma API real local |

## Testes

Testes unitários e de componentes ficam co-localizados (`*.test.ts` / `*.test.tsx`), com
Vitest, jsdom e Testing Library. Helpers e fixtures compartilhados ficam em `src/test/`.

```bash
npm test
npm run test:coverage
```

O E2E usa Playwright com a API inteiramente mockada por `page.route` — não precisa de
backend nem banco. Na primeira vez, instale o navegador:

```bash
npx playwright install chromium
npm run test:e2e
```

A suíte cobre login/redirect, cadastro/onboarding/logout, conexão de biblioteca e primeiro
sync no onboarding, biblioteca e filtros, favoritos e backlog, busca/detalhes com tracking e
histórico de logs, estatísticas e períodos, importação manual, revisão
(match/ignore/restore/commit) e configurações (tema, nota, idioma, tracking, chave TMDB e
Suwayomi). O CI roda unitários e E2E em jobs separados.

### Smoke contra a API real (opcional, fora do CI)

Prepare um SQLite descartável na `LoggedApi` e suba a API na porta 8001:

```bash
cd ../LoggedApi
export DATABASE_URL=sqlite:///./e2e.db
export BACKUP_ON_STARTUP=false
export LIBRARY_SYNC_SCHEDULER_ENABLED=false
alembic upgrade head
uvicorn main:app --port 8001
```

Em outro terminal, a partir de `LoggedApp`:

```bash
npm run test:e2e:real
```

O frontend sobe em `http://localhost:5173` e usa `http://127.0.0.1:8001` como API. Para
outro endereço, defina `LOGGED_E2E_API_URL`. A lista de CORS padrão da API já inclui a
porta 5173.

## Configuração

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | URL base da API no desenvolvimento local |

No Docker, a variável é um `ARG` de build e o valor padrão é vazio, para usar URLs relativas.
Alterações em `VITE_*` exigem reiniciar o dev server ou refazer o build.

## Estrutura

```text
LoggedApp/
├── src/
│   ├── components/ui/      # primitivas shadcn/ui
│   ├── components/tw/      # componentes de negócio
│   ├── pages/              # telas das rotas
│   ├── querries/           # hooks do TanStack Query (com dois "r")
│   ├── store/              # Redux Toolkit (auth e preferências)
│   ├── i18n/               # configuração do i18next
│   ├── layouts/
│   ├── test/               # setup, i18n e helpers de teste
│   ├── types/
│   └── utils/
├── e2e/                    # specs Playwright + mocks de API
├── public/locales/         # traduções (en e pt-BR)
├── nginx.conf              # proxy e fallback da SPA
├── Dockerfile
├── playwright.config.ts
├── vitest.config.ts
└── vite.config.ts
```

## Convenções

- O alias `@/*` aponta para `src/*`.
- A pasta é `src/querries/` (com dois "r"); não renomeie sem ajustar os imports.
- Todas as strings visíveis ao usuário usam `useTranslation()` e existem em
  `public/locales/en/` e `public/locales/pt-BR/`.
- Estado de servidor fica no TanStack Query; o Redux guarda apenas auth e preferências de UI.
- Componentes shadcn/ui seguem o estilo **new-york** e ficam em `src/components/ui/`.
- Temas disponíveis: claro, escuro, roxo claro/escuro e verde claro/escuro.

## Checagens antes de enviar alterações

```bash
npx tsc -b
npx eslint .
npm test
npm run build
```

`npm run lint` também pode ser usado, mas ele aplica correções automaticamente. Rode
`npm run test:e2e` quando alterar fluxos de navegação, importação ou preferências.

## Problemas comuns

| Sintoma | Causa / solução |
|---|---|
| Tela vazia ou erros de rede | Confirme que a API está em `http://localhost:8000` (`/health`) |
| Erro de CORS no console | Use o frontend em `http://localhost:5173` ou adicione a origem em `CORS_ORIGINS` na API |
| `npm run preview` não acessa a API | A porta 4173 não está no CORS padrão; adicione `http://localhost:4173` em `CORS_ORIGINS` |
| Porta 5173 em uso | Rode `npm run dev -- --port 5174` e libere a nova origem no backend |
| `npm ci` falha | Verifique a versão do Node (22) e apague `node_modules` antes de tentar de novo |
| `playwright test` falha por navegador ausente | Rode `npx playwright install chromium` |
| Build Docker falha por pasta vazia | Inicialize os submodules: `git submodule update --init --recursive` |
| Alterei o `.env` e nada mudou | Reinicie o dev server; em produção, refaça o build |
| Imagens não aparecem | Confirme que a API está servindo `/uploads` e que o proxy do Nginx está ativo |
