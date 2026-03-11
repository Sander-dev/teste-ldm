# BoardVault

Sistema web full-stack para gerenciamento de uma coleção de jogos de tabuleiro. Permite cadastrar, editar, excluir, filtrar e favoritar jogos, além de categorizá-los por mecânicas e temas.

## Stack

| Camada | Tecnologia |
|---|---|
| Back-end | Node.js + Fastify |
| ORM | Prisma |
| Banco de Dados | PostgreSQL |
| Validação | Zod (schemas compartilhados) |
| Front-end | Next.js 15 (App Router) |
| UI | Tailwind CSS + shadcn/ui + Radix UI |
| Estado/Fetch | TanStack Query (React Query) |
| Monorepo | Turborepo + pnpm workspaces |
| Linguagem | TypeScript (100%) |

## Estrutura do Projeto

```
boardgames/
├── apps/
│   ├── api/                → Back-end Fastify + Prisma
│   │   ├── src/
│   │   │   ├── modules/    → Rotas (games, mechanics, themes, stats)
│   │   │   ├── lib/        → Prisma client singleton
│   │   │   └── middlewares/ → Error handler (Zod + Prisma)
│   │   └── prisma/         → Schema, migrations, seed
│   │
│   └── web/                → Front-end Next.js
│       └── src/
│           ├── app/        → Páginas (dashboard, games, favorites, mechanics, themes)
│           ├── components/  → UI components + domain components
│           ├── hooks/       → React Query hooks (useGames, useMechanics, useThemes)
│           └── lib/         → API client, utils
│
└── packages/
    └── shared/             → Zod schemas + TypeScript types (compartilhados)
```

## Pré-requisitos

- **Node.js** >= 20
- **pnpm** >= 9
- **Docker** (para o PostgreSQL)

## Setup Rápido

```bash
# 1. Clonar o repositório
git clone <repo-url>
cd boardgames

# 2. Instalar dependências
pnpm install

# 3. Configurar variáveis de ambiente
cp .env.example apps/api/.env
cp .env.example apps/web/.env.local

# 4. Subir banco + migrations + seed (tudo em 1 comando)
pnpm setup

# 5. Iniciar em desenvolvimento
pnpm dev
```

A API estará em **http://localhost:3333** e o front-end em **http://localhost:3000**.

> **Próximas vezes:** basta `pnpm db:up && pnpm dev` (o banco já tem os dados).

## Variáveis de Ambiente

| Variável | Descrição | Padrão |
|---|---|---|
| `DATABASE_URL` | Connection string do PostgreSQL | `postgresql://boardgames:boardgames123@localhost:5432/boardgames` |
| `PORT` | Porta da API | `3333` |
| `NODE_ENV` | Ambiente | `development` |
| `NEXT_PUBLIC_API_URL` | URL da API para o front-end | `http://localhost:3333` |

## API Endpoints

### Games

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/games` | Listar jogos (filtros, paginação, ordenação) |
| `GET` | `/api/games/:id` | Detalhe de um jogo |
| `POST` | `/api/games` | Criar jogo |
| `PUT` | `/api/games/:id` | Atualizar jogo |
| `PATCH` | `/api/games/:id/favorite` | Alternar favorito |
| `DELETE` | `/api/games/:id` | Excluir jogo |

**Filtros disponíveis** (query params em `GET /api/games`):

`search`, `minPlayers`, `maxPlayers`, `mechanicIds`, `themeIds`, `isFavorite`, `sortBy` (title, rating, year, createdAt), `order` (asc, desc), `page`, `limit`

### Mecânicas / Temas

| Método | Rota |
|---|---|
| `GET` | `/api/mechanics` |
| `POST` | `/api/mechanics` |
| `PUT` | `/api/mechanics/:id` |
| `DELETE` | `/api/mechanics/:id` |
| `GET` | `/api/themes` |
| `POST` | `/api/themes` |
| `PUT` | `/api/themes/:id` |
| `DELETE` | `/api/themes/:id` |

### Outros

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/stats` | Estatísticas do dashboard |
| `GET` | `/health` | Health check |
| `GET` | `/docs` | Swagger UI |

## Funcionalidades

### Back-end
- CRUD completo de jogos, mecânicas e temas
- Relacionamentos many-to-many (jogos ↔ mecânicas, jogos ↔ temas)
- Filtros avançados com busca por texto, mecânica, tema, jogadores e favoritos
- Paginação e ordenação configuráveis
- Toggle de favorito
- Endpoint de estatísticas (dashboard)
- Validação Zod em todos os endpoints
- Error handler centralizado (Zod, Prisma, HTTP)
- Swagger/OpenAPI automático
- CORS configurado
- Seed com 8 jogos reais (Catan, Wingspan, Azul, Terraforming Mars, etc.)

### Front-end
- Dashboard com cards de estatísticas, barras de progresso por mecânica/tema, jogos recentes
- Listagem de jogos em grid responsiva com cards visuais
- Busca em tempo real com debounce
- Filtros por mecânica e tema via chips toggle
- Ordenação e paginação
- Formulário de criação/edição com react-hook-form + Zod
- Seleção de mecânicas e temas via chips interativos
- Página de detalhe do jogo com todas as informações
- Toggle de favorito com animação
- Página dedicada de favoritos
- CRUD de mecânicas e temas via modais
- Skeleton loaders em todas as páginas
- Empty states com ilustrações
- Dark mode (padrão) com toggle
- Layout com sidebar fixa e header glassmorphism
- Toasts de feedback em todas as ações
- Design responsivo

## Modelagem do Banco

```
Game (1) ←→ (N) GameMechanic (N) ←→ (1) Mechanic
Game (1) ←→ (N) GameTheme    (N) ←→ (1) Theme
```

Tabelas: `games`, `mechanics`, `themes`, `game_mechanics`, `game_themes`

## Tipagem Compartilhada

Os schemas Zod ficam em `packages/shared` e são importados por ambos front-end e back-end, garantindo:
- Validação consistente em runtime
- Tipos TypeScript inferidos automaticamente (`z.infer`)
- Single source of truth para contratos da API

## Scripts

| Comando | Descrição |
|---|---|
| `pnpm setup` | Sobe o banco, roda migrations e seed (primeira vez) |
| `pnpm dev` | Inicia API + front-end em desenvolvimento |
| `pnpm build` | Build de produção de todos os pacotes |
| `pnpm lint` | Type-check de todos os pacotes |
| `pnpm format` | Formata código com Prettier |
| `pnpm db:up` | Sobe apenas o PostgreSQL via Docker |
| `pnpm db:migrate` | Roda as Prisma migrations |
| `pnpm db:seed` | Popula o banco com dados de exemplo |
| `pnpm db:studio` | Abre o Prisma Studio (visualizar banco) |
