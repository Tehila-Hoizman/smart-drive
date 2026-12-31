import { Injectable } from '@nestjs/common';
import { GoogleGenAI } from '@google/genai';
import { SearchService } from './search.service';

export interface ChatAnswer {
    answer: string;
    sources: { documentId: number; documentName: string }[];
}

@Injectable()
export class ChatService {
    private ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    constructor(private searchService: SearchService) { }

    async ask(question: string): Promise<ChatAnswer> {
        const results = await this.searchService.search(question, 5);
        const relevant = results.filter((r) => r.distance < 0.4);

        if (relevant.length === 0) {
            return { answer: 'לא מצאתי מידע רלוונטי במסמכים.', sources: [] };
        }

        const context = relevant
            .map((r, i) => `[מקור ${i + 1}: ${r.documentName}]\n${r.content}`)
            .join('\n\n---\n\n');

        const response = await this.ai.models.generateContent({
            model: process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite',
            contents: `שאלה: ${question}\n\nמסמכים:\n${context}`,
            config: {
                systemInstruction:
                    'You answer questions using only the attached documents. If the answer is not in the documents, say you could not find it. Cite the document name for every fact you use. Answer in the same language as the question, briefly and clearly.',
            },
        });
        const uniqueSources = new Map(
            relevant.map((r) => [
                r.documentId,
                { documentId: r.documentId, documentName: r.documentName },
            ]),
        );
        const sources = [...uniqueSources.values()];


        return { answer: response.text ?? '', sources };
    }
}