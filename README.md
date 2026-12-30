# Smart Drive

AI-powered document storage that organizes itself.

Upload documents — recipes, contracts, receipts, medical files — and Smart Drive
classifies them into folders automatically, extracts key details like dates and
amounts, and lets you ask questions in natural language and get answers with
exact source citations. It also exposes an MCP server, so external AI tools can
search your documents securely.

## Status

Stage 1 in progress: document upload, list and delete, end to end.
Automatic classification, search, cited chat and the MCP server are planned
for the next stages and are not built yet.

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** NestJS, TypeScript, Prisma
- **Database:** PostgreSQL with pgvector
- **Queue:** Redis, BullMQ (stage 2)
- **AI:** LLM classification, embeddings, RAG with source citations (stages 2–3)
- **Protocol:** MCP server (stage 4)
- **Infra:** Docker Compose, GitHub Actions

## Project Structure

- `client` — React frontend
- `server` — NestJS backend
- `docker-compose.yml` — PostgreSQL and Redis

## Getting Started

Prerequisites: Node.js, Docker Desktop.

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

## API

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check, returns `{ "ok": true }` |
| GET | `/documents` | List documents, newest first |
| POST | `/documents` | Create a document from `{ "name": string, "content": string }` |
| DELETE | `/documents/:id` | Delete a document by id |

Stage 1 supports text files only. PDF support arrives with the classification stage.

## Roadmap

- Stage 2: automatic classification with a BullMQ queue, PDF support
- Stage 3: chunking, embeddings, pgvector search, cited chat, evals
- Stage 4: MCP server, Playwright tests, deployment
