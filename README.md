# Smart Drive

AI-powered document storage that organizes itself.

Upload documents — recipes, contracts, receipts, medical files — and Smart Drive
classifies them into folders automatically, summarizes each one, and flags
low-confidence items for manual review. Semantic search, cited chat and an MCP
server are planned for the next stages.

## Status

Stage 2 complete: PDF and text upload with text extraction, background
classification with BullMQ and Gemini structured output, category filtering,
and manual review with category correction. Verified on sample documents in
Hebrew and English.

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** NestJS, TypeScript, Prisma
- **Database:** PostgreSQL with pgvector
- **Queue:** Redis, BullMQ
- **AI:** Gemini classification with structured output (stage 2);
  embeddings and RAG with source citations (stage 3)
- **Protocol:** MCP server (stage 4)
- **Infra:** Docker Compose, GitHub Actions

## Project Structure

- `client` — React frontend
- `server` — NestJS backend
- `docker-compose.yml` — PostgreSQL and Redis

## Getting Started

Prerequisites: Node.js, Docker Desktop, a Gemini API key from Google AI Studio.

1. Start the database and Redis:

   ```
   docker compose up -d
   ```

2. Set up the server:

   ```
   cd server
   npm install
   ```

   Create `server/.env` with:

   ```
   DATABASE_URL="postgresql://smartdrive:smartdrive@localhost:5432/smartdrive?schema=public"
   GEMINI_API_KEY=your-key-here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

   Apply migrations and generate the Prisma client:

   ```
   npx prisma migrate dev
   npx prisma generate
   ```

3. Run the server:

   ```
   npm run start:dev
   ```

   The API runs on http://localhost:3000. Check http://localhost:3000/health.

4. Run the client in a second terminal:

   ```
   cd client
   npm install
   npm run dev
   ```

   The client runs on http://localhost:5173.

## How Classification Works

Uploading a file saves the original, extracts its text, and enqueues a
classification job. A BullMQ worker calls Gemini with a JSON schema that
forces a structured result: one of seven categories (recipes, contracts,
receipts, medical, work, family, other), a one-sentence summary in the
document's language, and a confidence score. Results below 0.7 confidence,
and anything classified as other, go to manual review instead of being filed
automatically. Failed jobs retry with exponential backoff.

## API

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check, returns `{ "ok": true }` |
| GET | `/documents` | List documents, newest first |
| POST | `/documents` | Upload a PDF or text file as multipart form data, field `file` |
| PATCH | `/documents/:id` | Correct a document's category from `{ "category": string }` |
| DELETE | `/documents/:id` | Delete a document by id |

## Roadmap

- Stage 3: chunking, embeddings, pgvector search, cited chat, evals
- Stage 4: MCP server, Playwright tests, deployment
