# Planejamento — Sistema de Gerenciamento de Jogos de Tabuleiro

> **Projeto:** Teste de Processo Seletivo — LDM  
> **Prazo:** 1 semana  
> **Status:** Aguardando aprovação

---

## 1. Visão Geral

Sistema web completo (full-stack) para gerenciamento de uma coleção pessoal de jogos de tabuleiro (Board Games). O usuário poderá cadastrar, editar, excluir, visualizar, filtrar e favoritar jogos, além de categorizá-los por mecânicas, temas e número de jogadores.

---

## 2. Stack Tecnológica

| Camada | Tecnologia | Justificativa |
|---|---|---|
| **Runtime** | Node.js | Ecossistema maduro, ampla documentação |
| **Framework Back-end** | Fastify | Alta performance, schema-based, plugin ecosystem robusto |
| **ORM** | Prisma | DX excelente, migrations automáticas, type-safety nativo |
| **Banco de Dados** | PostgreSQL | Relacional robusto, ideal para a modelagem proposta |
| **Validação** | Zod | Validação + inferência de tipos em runtime |
| **Front-end** | Next.js 14 (App Router) | SSR/SSG, roteamento baseado em arquivos, React Server Components |
| **UI** | Tailwind CSS + shadcn/ui | Componentes acessíveis, design system consistente, prototipação rápida |
| **Fetch/State** | TanStack Query (React Query) | Cache, revalidação, mutations com UX otimista |
| **Monorepo** | Turborepo | Compartilhamento de tipos, scripts unificados, build caching |
| **Linguagem** | TypeScript (100%) | Tipagem compartilhada entre front e back |
| **Containerização** | Docker + Docker Compose | Ambiente reproduzível (PostgreSQL + app) |

---

## 3. Arquitetura do Projeto

```
boardgames/
├── apps/
│   ├── api/                    # Back-end Fastify
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── games/      # CRUD de jogos
│   │   │   │   ├── mechanics/  # CRUD de mecânicas
│   │   │   │   ├── themes/     # CRUD de temas
│   │   │   │   └── favorites/  # Favoritos
│   │   │   ├── lib/            # Prisma client, helpers
│   │   │   ├── middlewares/    # Error handler, logger
│   │   │   └── server.ts       # Bootstrap do Fastify
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── migrations/
│   │   │   └── seed.ts         # Dados iniciais de exemplo
│   │   └── package.json
│   │
│   └── web/                    # Front-end Next.js
│       ├── src/
│       │   ├── app/            # App Router (pages)
│       │   ├── components/     # Componentes reutilizáveis
│       │   ├── hooks/          # Custom hooks (useGames, useFavorites...)
│       │   ├── lib/            # API client, utils
│       │   └── styles/         # Tailwind config, globals
│       └── package.json
│
├── packages/
│   └── shared/                 # Tipos e schemas compartilhados
│       ├── src/
│       │   ├── schemas/        # Zod schemas (game, mechanic, theme...)
│       │   └── types/          # TypeScript types inferidos dos schemas
│       └── package.json
│
├── docker-compose.yml
├── turbo.json
├── package.json
└── README.md
```

### Fluxo de Dados

```
[Browser] → [Next.js (SSR/Client)] → [Fastify API] → [Prisma] → [PostgreSQL]
                                           ↑
                                    Zod validation
                                    (shared schemas)
```

---

## 4. Modelagem do Banco de Dados

### Diagrama Entidade-Relacionamento

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────┐
│   Mechanic  │       │  GameMechanic    │       │    Game      │
├─────────────┤       ├──────────────────┤       ├─────────────┤
│ id (PK)     │──┐    │ gameId (FK)      │   ┌──│ id (PK)     │
│ name        │  └───│ mechanicId (FK)  │───┘  │ title       │
│ description │       └──────────────────┘      │ description │
│ createdAt   │                                  │ imageUrl    │
│ updatedAt   │       ┌──────────────────┐      │ minPlayers  │
└─────────────┘       │  GameTheme       │      │ maxPlayers  │
                      ├──────────────────┤      │ playtime    │
┌─────────────┐       │ gameId (FK)      │───┐  │ age         │
│   Theme     │       │ themeId (FK)     │   │  │ year        │
├─────────────┤   ┌──│                  │   │  │ publisher   │
│ id (PK)     │───┘   └──────────────────┘   │  │ isFavorite  │
│ name        │                               │  │ rating      │
│ description │       ┌──────────────────┐   │  │ createdAt   │
│ createdAt   │       │  Favorite        │   │  │ updatedAt   │
│ updatedAt   │       ├──────────────────┤   │  └─────────────┘
└─────────────┘       │ id (PK)          │   │
                      │ gameId (FK) UNIQ │───┘
                      │ notes            │
                      │ createdAt        │
                      └──────────────────┘
```

### Prisma Schema (prévia)

```prisma
model Game {
  id          String   @id @default(cuid())
  title       String
  description String?
  imageUrl    String?
  minPlayers  Int
  maxPlayers  Int
  playtime    Int?          // em minutos
  age         Int?          // idade mínima recomendada
  year        Int?          // ano de publicação
  publisher   String?
  rating      Float?        @default(0)
  isFavorite  Boolean       @default(false)
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  mechanics   GameMechanic[]
  themes      GameTheme[]

  @@map("games")
}

model Mechanic {
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  games       GameMechanic[]

  @@map("mechanics")
}

model Theme {
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  games       GameTheme[]

  @@map("themes")
}

model GameMechanic {
  gameId     String
  mechanicId String
  game       Game     @relation(fields: [gameId], references: [id], onDelete: Cascade)
  mechanic   Mechanic @relation(fields: [mechanicId], references: [id], onDelete: Cascade)

  @@id([gameId, mechanicId])
  @@map("game_mechanics")
}

model GameTheme {
  gameId  String
  themeId String
  game    Game  @relation(fields: [gameId], references: [id], onDelete: Cascade)
  theme   Theme @relation(fields: [themeId], references: [id], onDelete: Cascade)

  @@id([gameId, themeId])
  @@map("game_themes")
}
```

---

## 5. API — Endpoints

### Games (`/api/games`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/games` | Listar jogos (com paginação e filtros) |
| `GET` | `/api/games/:id` | Detalhe de um jogo |
| `POST` | `/api/games` | Criar novo jogo |
| `PUT` | `/api/games/:id` | Atualizar jogo |
| `DELETE` | `/api/games/:id` | Excluir jogo |
| `PATCH` | `/api/games/:id/favorite` | Alternar favorito |

#### Filtros Avançados (query params em `GET /api/games`)

| Parâmetro | Tipo | Descrição |
|---|---|---|
| `search` | string | Busca por título (case-insensitive) |
| `minPlayers` | number | Mínimo de jogadores |
| `maxPlayers` | number | Máximo de jogadores |
| `mechanics` | string[] | IDs das mecânicas (AND/OR) |
| `themes` | string[] | IDs dos temas (AND/OR) |
| `isFavorite` | boolean | Apenas favoritos |
| `sortBy` | string | Campo de ordenação (`title`, `rating`, `year`, `createdAt`) |
| `order` | string | `asc` ou `desc` |
| `page` | number | Página atual |
| `limit` | number | Itens por página (padrão: 20) |

### Mecânicas (`/api/mechanics`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/mechanics` | Listar todas |
| `POST` | `/api/mechanics` | Criar mecânica |
| `PUT` | `/api/mechanics/:id` | Atualizar mecânica |
| `DELETE` | `/api/mechanics/:id` | Excluir mecânica |

### Temas (`/api/themes`)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/themes` | Listar todos |
| `POST` | `/api/themes` | Criar tema |
| `PUT` | `/api/themes/:id` | Atualizar tema |
| `DELETE` | `/api/themes/:id` | Excluir tema |

### Formato de Resposta Padrão

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dados inválidos",
    "details": [...]
  }
}
```

---

## 6. Validação com Zod (Pacote Compartilhado)

Os schemas serão definidos no pacote `packages/shared` e importados por ambos front-end e back-end.

```typescript
// packages/shared/src/schemas/game.ts
import { z } from 'zod'

export const createGameSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório').max(200),
  description: z.string().max(2000).optional(),
  imageUrl: z.string().url().optional(),
  minPlayers: z.number().int().min(1).max(99),
  maxPlayers: z.number().int().min(1).max(99),
  playtime: z.number().int().positive().optional(),
  age: z.number().int().min(0).max(99).optional(),
  year: z.number().int().min(1900).max(2030).optional(),
  publisher: z.string().max(200).optional(),
  rating: z.number().min(0).max(10).optional(),
  mechanicIds: z.array(z.string().cuid()).optional(),
  themeIds: z.array(z.string().cuid()).optional(),
}).refine(data => data.maxPlayers >= data.minPlayers, {
  message: 'Máximo de jogadores deve ser >= mínimo',
  path: ['maxPlayers'],
})

export const updateGameSchema = createGameSchema.partial()

export const gameFiltersSchema = z.object({
  search: z.string().optional(),
  minPlayers: z.coerce.number().int().positive().optional(),
  maxPlayers: z.coerce.number().int().positive().optional(),
  mechanics: z.array(z.string()).optional(),
  themes: z.array(z.string()).optional(),
  isFavorite: z.coerce.boolean().optional(),
  sortBy: z.enum(['title', 'rating', 'year', 'createdAt']).optional(),
  order: z.enum(['asc', 'desc']).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
})

// Tipos inferidos automaticamente
export type CreateGameInput = z.infer<typeof createGameSchema>
export type UpdateGameInput = z.infer<typeof updateGameSchema>
export type GameFilters = z.infer<typeof gameFiltersSchema>
```

---

## 7. Front-end — Páginas e Funcionalidades

### Mapa de Páginas

| Rota | Página | Descrição |
|---|---|---|
| `/` | Home / Dashboard | Visão geral: total de jogos, favoritos recentes, estatísticas |
| `/games` | Lista de Jogos | Grid/lista com filtros avançados, busca e paginação |
| `/games/new` | Novo Jogo | Formulário de cadastro |
| `/games/[id]` | Detalhe do Jogo | Visualização completa com ações |
| `/games/[id]/edit` | Editar Jogo | Formulário de edição |
| `/favorites` | Favoritos | Lista filtrada de jogos favoritos |
| `/mechanics` | Mecânicas | CRUD de mecânicas (pode ser modal ou página) |
| `/themes` | Temas | CRUD de temas (pode ser modal ou página) |

### Componentes Principais

- **GameCard** — Card de exibição do jogo na grid (imagem, título, jogadores, rating, botão favorito)
- **GameForm** — Formulário reutilizável para criação/edição (com validação Zod via react-hook-form)
- **FilterSidebar / FilterBar** — Painel de filtros avançados (mecânicas, temas, jogadores, busca)
- **Pagination** — Componente de paginação
- **FavoriteButton** — Toggle de favorito com animação (atualização otimista)
- **SearchInput** — Input com debounce para busca em tempo real
- **DataTable** — Tabela alternativa à grid para visualização
- **ConfirmDialog** — Modal de confirmação para exclusões
- **Toast/Notification** — Feedback visual de ações (shadcn/ui)

### UX e Diferenciais

- Layout responsivo (mobile-first)
- Skeleton loaders durante carregamento
- Atualização otimista ao favoritar/desfavoritar
- Debounce na busca por texto
- Animações sutis com Framer Motion (opcional)
- Modo escuro (dark mode) nativo via Tailwind
- Empty states ilustrados

---

## 8. Diferenciais / Melhorias Além do Escopo

Para agregar valor além dos requisitos mínimos:

| Melhoria | Descrição | Prioridade |
|---|---|---|
| **Seed com dados reais** | Popular o banco com jogos conhecidos (Catan, Azul, Wingspan...) | Alta |
| **Upload de imagem** | Upload local ou URL para capa do jogo | Média |
| **Dashboard com estatísticas** | Total de jogos, distribuição por mecânica/tema, gráficos simples | Média |
| **Import/Export** | Exportar coleção como JSON/CSV | Baixa |
| **Dark Mode** | Toggle de tema claro/escuro | Alta |
| **Testes automatizados** | Testes unitários nos schemas + testes de integração na API | Alta |
| **Docker Compose** | Subir tudo com um comando (`docker compose up`) | Alta |
| **Documentação da API** | Swagger/OpenAPI gerado automaticamente pelo Fastify | Média |
| **Rate Limiting** | Proteção básica contra abuso na API | Baixa |
| **Health Check** | Endpoint `/health` para monitoramento | Baixa |

---

## 9. Cronograma (7 dias)

| Dia | Atividade | Entregável |
|---|---|---|
| **Dia 1** | Setup do monorepo (Turborepo), configuração do Prisma, Docker Compose, schema do banco, seed | Ambiente rodando, banco modelado |
| **Dia 2** | Desenvolvimento da API: CRUD de Games, Mechanics, Themes | Endpoints funcionais no Insomnia/Postman |
| **Dia 3** | Filtros avançados, paginação, validação Zod, tratamento de erros, Swagger | API completa e documentada |
| **Dia 4** | Setup do Next.js, layout base, roteamento, API client, integração com React Query | Front-end base conectado à API |
| **Dia 5** | Páginas de listagem, formulários de CRUD, filtros no front, favoritos | Funcionalidades core implementadas |
| **Dia 6** | Dashboard, dark mode, polimento de UI, responsividade, estados vazios | UX refinada |
| **Dia 7** | Testes, revisão de código, README detalhado, ajustes finais, deploy (opcional) | Projeto finalizado |

---

## 10. Testes

### Back-end

- **Unitários:** Validação dos Zod schemas (inputs válidos e inválidos)
- **Integração:** Testes dos endpoints da API com banco de teste (Prisma + SQLite ou PostgreSQL de teste)
- **Ferramenta:** Vitest

### Front-end

- **Componentes:** Testes de renderização com Testing Library (opcional se o tempo for curto)
- **Ferramenta:** Vitest + React Testing Library

---

## 11. Variáveis de Ambiente

```env
# API
DATABASE_URL=postgresql://user:password@localhost:5432/boardgames
PORT=3333
NODE_ENV=development

# Web
NEXT_PUBLIC_API_URL=http://localhost:3333
```

---

## 12. Como Rodar o Projeto (prévia do README)

```bash
# Clonar o repositório
git clone <repo-url>
cd boardgames

# Subir o banco com Docker
docker compose up -d postgres

# Instalar dependências
pnpm install

# Rodar migrations e seed
pnpm --filter api prisma migrate dev
pnpm --filter api prisma db seed

# Iniciar em desenvolvimento
pnpm dev
```

---

## 13. Critérios de Qualidade

- [x] TypeScript strict mode em todo o projeto
- [x] ESLint + Prettier configurados
- [x] Nenhum `any` no código
- [x] Schemas Zod como single source of truth para validação e tipos
- [x] Tratamento de erros centralizado na API
- [x] Código modular e bem organizado (separation of concerns)
- [x] Commits semânticos (conventional commits)
- [x] README completo com instruções de setup

---

## 14. Riscos e Mitigações

| Risco | Impacto | Mitigação |
|---|---|---|
| Complexidade do monorepo | Atraso no setup inicial | Usar template Turborepo pronto |
| Escopo de filtros avançados | Pode consumir mais tempo | Priorizar filtros essenciais primeiro |
| Upload de imagens | Adiciona complexidade | Usar apenas URL como fallback |
| Tempo curto para testes | Cobertura baixa | Focar em testes dos schemas e endpoints críticos |

---

*Documento gerado para aprovação interna. Após aprovação, a implementação seguirá este planejamento como guia.*
