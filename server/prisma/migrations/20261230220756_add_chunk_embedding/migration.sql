CREATE EXTENSION IF NOT EXISTS vector;
ALTER TABLE "Chunk" ADD COLUMN "embedding" vector(768);
CREATE INDEX chunk_embedding_hnsw_idx ON "Chunk" USING hnsw (embedding vector_cosine_ops);