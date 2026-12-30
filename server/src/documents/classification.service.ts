import { Injectable } from '@nestjs/common';
import { GoogleGenAI, Type } from '@google/genai';

export const CATEGORIES = [
  'recipes',
  'contracts',
  'receipts',
  'medical',
  'work',
  'family',
  'other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface ClassificationResult {
  category: Category;
  summary: string;
  confidence: number;
}

@Injectable()
export class ClassificationService {
    private ai = new GoogleGenAI({apiKey:process.env.GEMINI_API_KEY});
    async classify(content:string):Promise<ClassificationResult>{
        const text = content.slice(0,8000);
        const response = await this.ai.models.generateContent({
            model: process.env.GEMINI_MODEL ?? 'gemini-2.5-flash-lite',
            contents: text,
            config:{
                systemInstruction:          'You classify personal documents into exactly one category. ' +
          'Return a one-sentence summary in the document language and a confidence between 0 and 1. ' +
          'If the document does not clearly fit any category, use other with low confidence.',
          responseMimeType: 'application/json',
          responseSchema:{
            type:Type.OBJECT,
            properties:{
                category: {type:Type.STRING, enum:[...CATEGORIES]},
                summary: {type:Type.STRING},
                confidence: {type: Type.NUMBER},
            },
            required: ['category', 'summary', 'confidence'],
          },
            },
        });
        const result = JSON.parse(response.text ?? '{}') as ClassificationResult;
           if (!CATEGORIES.includes(result.category)) {
      throw new Error(`Invalid category: ${result.category}`);
    }
    if (result.confidence < 0 || result.confidence > 1) {
      throw new Error(`Invalid confidence: ${result.confidence}`);
    }

    return result;
  }
}