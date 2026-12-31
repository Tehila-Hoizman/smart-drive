import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmbeddingService } from './embedding.service';

export interface SearchResult {
  chunkId: number;
  documentId: number;
  documentName: string;
  content: string;
  distance: number;
}

@Injectable()
export class SearchService {
  constructor(
    private prisma: PrismaService,
    private embedding: EmbeddingService,
  ) {}

  async search(query: string, limit = 5): Promise<SearchResult[]> {
    const queryEmbedding = await this.embedding.embed(query);
    const vector = `[${queryEmbedding.join(',')}]`;

    return this.prisma.$queryRaw<SearchResult[]>`
      SELECT
        c.id AS "chunkId",
        c."documentId" AS "documentId",
        d.name AS "documentName",
        c.content AS content,
        c.embedding <=> ${vector}::vector AS distance
      FROM "Chunk" c
      JOIN "Document" d ON d.id = c."documentId"
      WHERE c.embedding IS NOT NULL
      ORDER BY distance ASC
      LIMIT ${limit}
    `;
  }
}