# Smart Drive — Project Instructions

AI-powered document storage: upload PDF/text documents, automatic
classification into categories with summaries, manual review for low-confidence
items. Semantic search, cited chat and an MCP server are planned (stages 3–4).

## Structure

- `server/` — NestJS + TypeScript + Prisma backend, runs on http://localhost:3000
- `client/` — React + TypeScript + Vite frontend, runs on http://localhost:5173
- `docker-compose.yml` — PostgreSQL (pgvector) and Redis, started with `docker compose up -d`

The server and client run locally, not in Docker. Only PostgreSQL and Redis
run in containers, so the server connects to `localhost:5432` and
`localhost:6379`.

## Commands

- Server: `cd server && npm run start:dev`
- Client: `cd client && npm run dev`
- Infra: `docker compose up -d` from the project root
- Prisma: `cd server && npx prisma migrate dev` after schema changes,
  `npx prisma generate` to rebuild the client

## Architecture

- Upload flow: multipart file → text extraction (unpdf for PDF, utf-8 for
  text) → original saved under `server/uploads/` (not in git) → document row
  in PostgreSQL → classification job enqueued in BullMQ (queue `documents`,
  job `classify-document`, payload is only `documentId`).
- `DocumentsProcessor` reads the document, calls `ClassificationService`,
  saves category/summary/confidence, sets status by threshold.
- `ClassificationService` is the only place that knows the LLM provider
  (Gemini, model from `GEMINI_MODEL` env var). Everything else depends only on
  its `classify(content)` contract returning `{ category, summary, confidence }`.
- Categories are fixed: recipes, contracts, receipts, medical, work, family,
  other. The single source of truth is `CATEGORIES` in
  `server/src/documents/classification.service.ts`.
- Status flow: new → processing → classified / needs_review.
  Confidence below 0.7, or category `other`, goes to needs_review.
  Manual category correction always sets classified.
- Queue jobs retry 3 times with exponential backoff. Redis is required for
  uploads to succeed (ioredis is a direct dependency of the server).

## Rules

- Secrets live only in `server/.env` (`DATABASE_URL`, `GEMINI_API_KEY`,
  `GEMINI_MODEL`). Never commit `.env`, never print secret values, never put
  keys in code or chat.
- Check `git status` before every commit. Stop if `.env`, `node_modules` or
  `uploads/` appear.
- Commit at every stable working point with a clear verb-first message, for
  example `stage 2: classify documents with gemini structured output`.
- Work on a feature branch per part, merge to `main` when the part is done
  and verified. Do not work directly on `main` mid-stage.
- The client is intentionally a single `App.tsx` for now. Do not split into
  components or add design work until the design stage.
- Do not add new technologies mid-stage. Stage 3 adds chunking, embeddings and
  pgvector search; stage 4 adds the MCP server, Playwright and deployment.
- Validate LLM output in code even when structured output is enforced:
  category must be in `CATEGORIES`, confidence must be between 0 and 1.
- Server error messages are in English; client UI text is in Hebrew.

## Working Style With Tehila

Tehila writes the core logic herself and wants to understand every line.
Explain options and trade-offs before writing code. Prefer guidance, targeted
corrections to code she wrote, tests, and code review over generating whole
features. When she asks for code, give it copyable and explain it line by
line in Hebrew, from the basics, with examples from this project.

## Known Issues

- Deleting a document removes the database row but not the file in
  `server/uploads/`; orphan files accumulate. Fix planned.
- If enqueueing fails after the document is saved, the upload errors although
  the document exists (no outbox pattern yet).
- Documents whose classification fails all retries stay in `processing`;
  there is no `failed` status handling yet.