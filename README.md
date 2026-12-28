# Smart Drive

AI-powered document storage that organizes itself.

Upload documents — recipes, contracts, receipts, medical files — and Smart Drive
classifies them into folders automatically, extracts key details like dates and
amounts, and lets you ask questions in natural language and get answers with
exact source citations. It also exposes an MCP server, so external AI tools can
search your documents securely.

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** NestJS, TypeScript
- **Database:** PostgreSQL with pgvector
- **Queue:** Redis, BullMQ
- **AI:** LLM classification, embeddings, RAG with source citations
- **Protocol:** MCP server
- **Infra:** Docker Compose, GitHub Actions

## Project Structure

- `apps/web` — React frontend
- `apps/api` — NestJS backend
- `packages/shared` — shared TypeScript types

## Getting Started

Coming soon.