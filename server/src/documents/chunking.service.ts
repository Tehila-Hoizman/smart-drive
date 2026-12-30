import { Injectable } from '@nestjs/common';

const MAX_CHUNK_SIZE = 800;
const OVERLAP_SIZE = 100;

@Injectable()
export class ChunkingService {
  chunkText(content: string): string[] {
    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    const chunks: string[] = [];
    let current = '';

    for (const paragraph of paragraphs) {
      if (paragraph.length > MAX_CHUNK_SIZE) {
        if (current) {
          chunks.push(current);
          current = '';
        }
        chunks.push(...this.splitLongParagraph(paragraph));
        continue;
      }

      if (current && current.length + paragraph.length + 2 > MAX_CHUNK_SIZE) {
        chunks.push(current);
        current = paragraph;
      } else {
        current = current ? `${current}\n\n${paragraph}` : paragraph;
      }
    }

    if (current) {
      chunks.push(current);
    }

    return chunks;
  }

  private splitLongParagraph(paragraph: string): string[] {
    const parts: string[] = [];
    let start = 0;

    while (start < paragraph.length) {
      const end = start + MAX_CHUNK_SIZE;
      parts.push(paragraph.slice(start, end));
      if (end >= paragraph.length) break;
      start = end - OVERLAP_SIZE;
    }

    return parts;
  }
}