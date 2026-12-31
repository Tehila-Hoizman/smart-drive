import { Injectable } from '@nestjs/common';
import { GoogleGenAI, Type } from '@google/genai';
import { PrismaService } from '../prisma/prisma.service';
import { SearchService } from './search.service';
import { findQuotes, TextRange } from './highlight';

export interface ChatAnswer {
    answer: string;
    sources: ChatSource[];
}

export interface ChatSource {
    documentId: number;
    documentName: string;
    // Positions in the document's content that the answer is based on
    highlights: TextRange[];
}

@Injectable()
export class ChatService {
    private ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    constructor(private searchService: SearchService, private prisma: PrismaService) { }

    async ask(question: string): Promise<ChatAnswer> {
        const results = await this.searchService.search(question, 5);
        const relevant = results.filter((r) => r.distance < 0.4);

        if (relevant.length === 0) {
            return { answer: 'לא מצאתי מידע רלוונטי במסמכים.', sources: [] };
        }

        const context = relevant
            .map((r) => `[${r.documentName}]\n${r.content}`)
            .join('\n\n');

        const response = await this.ai.models.generateContent({
            model: process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite',
            contents: `שאלה: ${question}\n\nמסמכים:\n${context}`,
            config: {
                systemInstruction:
                    'You answer questions using only the attached documents. ' +
                    'If the answer is not in the documents, say you could not find it. ' +
                    'If several documents answer the question, give the answer from each one separately with its document name. Do not merge conflicting values into one answer. ' +
                    'Cite the document name for every fact, not a source number. ' +
                    'Answer in the same language as the question, briefly and clearly. ' +
                    'In quotes, return the exact lines or sentences from the documents that the answer is based on, copied character by character, without translating or fixing them. Only the few that directly support the answer. If the answer was not found, return an empty list.',
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        answer: { type: Type.STRING },
                        quotes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['answer', 'quotes'],
                },
            },
        });
        const result = JSON.parse(response.text ?? '{}') as { answer?: unknown; quotes?: unknown };
        if (typeof result.answer !== 'string') {
            throw new Error('Invalid chat answer');
        }
        const quotes = Array.isArray(result.quotes)
            ? result.quotes.filter((quote) => typeof quote === 'string')
            : [];

        // A Map keeps one entry per document, in order of relevance
        const uniqueSources = new Map(relevant.map((r) => [r.documentId, r.documentName]));
        const documents = await this.prisma.document.findMany({
            where: { id: { in: [...uniqueSources.keys()] } },
            select: { id: true, content: true },
        });
        const contents = new Map(documents.map((d) => [d.id, d.content]));

        const sources = [...uniqueSources].map(([documentId, documentName]) => ({
            documentId,
            documentName,
            highlights: findQuotes(contents.get(documentId) ?? '', quotes),
        }));

        return { answer: result.answer, sources };
    }
}