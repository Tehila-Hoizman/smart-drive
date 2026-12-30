import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class EmbeddingService {
  private ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  async embed(text: string): Promise<number[]> {
const response = await this.ai.models.embedContent({
  model: process.env.GEMINI_EMBEDDING_MODEL ?? 'gemini-embedding-001',
  contents: text,
  config: { outputDimensionality: 768 },
});

    const values = response.embeddings?.[0]?.values;
    if (!values || values.length === 0) {
      throw new Error('Empty embedding response');
    }
    return values;
  }
}