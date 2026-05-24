# LLM Observability Platform

Production-style monorepo for multi-turn chat, streaming inference, and async inference log ingestion with PostgreSQL, Redis (BullMQ), and OpenAI.

## Architecture

```text
┌─────────────┐     SSE/stream      ┌──────────────┐     ObservedOpenAI     ┌────────────┐
│   Frontend  │ ──────────────────► │ chat-service │ ─────────────────────► │  OpenAI    │
│  (React)    │                     │   (Express)  │                        └────────────┘
└──────┬──────┘                     └──────┬───────┘
       │                                   │ async POST /logs
       │ GET /logs                         ▼
       │                          ┌──────────────────┐     BullMQ      ┌──────────┐
       └─────────────────────────► │ ingestion-service│ ───────────────► │  Worker  │
                                  │    (Express)     │                  └────┬─────┘
                                  └────────┬─────────┘                       │
                                           │                                 ▼
                                           └────────────► PostgreSQL ◄────────┘
```

## Monorepo layout

| Path | Purpose |
|------|---------|
| `apps/frontend` | React + Vite chat UI, React Query, Zustand |
| `apps/chat-service` | Conversations, streaming chat, SDK integration |
| `apps/ingestion-service` | Log ingestion API, Zod validation, BullMQ worker |
| `packages/llm-sdk` | OpenAI wrapper with latency/token logging |
| `packages/shared-types` | Zod schemas and shared API contracts |
| `packages/database` | Prisma schema and client (shared by services) |

> **Note:** `packages/database` is added so both backend services share one Prisma schema and migration history.

## Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose
- OpenAI API key

## Quick start

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env
cp apps/frontend/.env.example apps/frontend/.env
cp apps/chat-service/.env.example apps/chat-service/.env
cp apps/ingestion-service/.env.example apps/ingestion-service/.env
```

Set `OPENAI_API_KEY` and align `INGESTION_API_KEY` across chat-service, ingestion-service, and frontend.

### 3. Start infrastructure

```bash
pnpm docker:up
```

### 4. Database setup

```bash
pnpm db:generate
pnpm db:push
```

For production migrations, use `pnpm db:migrate` instead of `db:push`.

### 5. Build shared packages

```bash
pnpm --filter @llm-obs/shared-types build
pnpm --filter @llm-obs/database build
pnpm --filter @llm-obs/llm-sdk build
```

### 6. Run services

In separate terminals (or use `pnpm dev` to run all):

```bash
pnpm dev:ingestion
pnpm dev:chat
pnpm dev:frontend
```

Open http://localhost:5173

## API overview

### Chat service (`:3001`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/v1/conversations` | List conversations |
| POST | `/api/v1/conversations` | Create conversation |
| GET | `/api/v1/conversations/:id` | Get conversation + messages |
| POST | `/api/v1/conversations/:id/messages/stream` | Stream assistant reply (SSE) |

### Ingestion service (`:3002`)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| POST | `/api/v1/logs` | Ingest inference log (requires `x-api-key`) |
| GET | `/api/v1/logs` | List inference logs |

Set `USE_INGESTION_QUEUE=false` to persist logs synchronously without Redis (useful for local debugging).

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Run all packages in dev mode |
| `pnpm build` | Build all packages |
| `pnpm docker:up` | Start Postgres + Redis |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:push` | Push schema to database |
| `pnpm db:studio` | Open Prisma Studio |

## Environment variables

See [.env.example](.env.example) for the full list. Critical variables:

- `DATABASE_URL` — PostgreSQL connection string
- `REDIS_URL` — Redis for BullMQ
- `OPENAI_API_KEY` — OpenAI access
- `INGESTION_API_KEY` — Protects ingestion endpoints
- `INGESTION_API_URL` — Used by chat-service / SDK log shipper
- `VITE_*` — Frontend API endpoints

## License

Private / assignment use.
