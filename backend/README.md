# Backend API

Express + TypeScript backend for multi-turn chat with OpenAI (via `@llm-obs/llm-sdk`) and PostgreSQL persistence.

## Architecture

```text
Frontend → Express (backend) → llm-sdk → OpenAI
                ↓
           PostgreSQL (Prisma)
                ↓
     InferenceLog (local) + optional ingestion-service
```

## Folder structure

| Path | Purpose |
|------|---------|
| `prisma/schema.prisma` | Database models: Conversation, Message, InferenceLog |
| `src/server.ts` | Process entry, graceful shutdown |
| `src/app.ts` | Express app wiring |
| `src/config/env.ts` | Zod-validated environment variables |
| `src/routes/` | HTTP route definitions |
| `src/controllers/` | Request parsing + response formatting |
| `src/services/` | Business logic (chat, conversations, context, inference logs) |
| `src/lib/` | Prisma re-export, SDK client, logger, log shipper |
| `src/middleware/` | Error handling, request logging |
| `src/utils/` | SSE helpers, async route wrapper |
| `src/types/` | Shared backend TypeScript types |
| `src/errors/` | Application error classes |

## API

| Method | Path | Description |
|--------|------|-------------|
| POST | `/chat` | Stream chat (SSE). Body: `{ message, conversationId?, model? }` |
| GET | `/conversations` | List conversations |
| GET | `/conversation/:id` | Conversation with messages + recent inference logs |
| GET | `/health` | Health check |

## Run

```bash
cp .env.example .env
pnpm install
pnpm db:push          # from repo root, or pnpm --filter @llm-obs/database db:push
pnpm dev:backend
```

## Environment

See `.env.example`. Required: `DATABASE_URL`, `OPENAI_API_KEY`.

Optional remote ingestion: `INGESTION_API_URL`, `INGESTION_API_KEY`, `ENABLE_REMOTE_INGESTION=true`.
