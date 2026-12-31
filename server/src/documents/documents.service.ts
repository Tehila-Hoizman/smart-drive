import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { extractText as extractPdfText } from 'unpdf';
import { writeFile, mkdir, readFile } from 'fs/promises'
import { join, extname } from 'path';
import { randomUUID } from 'crypto';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CATEGORIES, Category } from './classification.service';

@Injectable()
export class DocumentsService {
    constructor(
        private prisma: PrismaService,
        @InjectQueue('documents') private documentsQueue: Queue,
    ) { }
    async extractText(file: Express.Multer.File): Promise<string> {
        if (file.mimetype === 'application/pdf') {
            const result = await extractPdfText(Uint8Array.from(file.buffer)); return result.text.join('\n');
        }
        if (file.mimetype === 'text/plain') {
            return file.buffer.toString('utf-8');
        }

        throw new BadRequestException('Unsupported file type');
    }

    async create(file: Express.Multer.File) {
        const content = await this.extractText(file);
        const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
        const uniqueName = `${Date.now()}-${randomUUID()}${extname(originalName)}`;
        const filePath = join(process.cwd(), 'uploads', uniqueName);
        await mkdir(join(process.cwd(), 'uploads'), { recursive: true });
        await writeFile(filePath, file.buffer);
        const document = await this.prisma.document.create({
            data: {
                name: originalName,
                content,
                fileName: originalName,
                mimeType: file.mimetype,
                filePath: join('uploads', uniqueName),
            },
        });
        await this.documentsQueue.add(
            'classify-document',
            { documentId: document.id },
            { attempts: 3, backoff: { type: 'exponential', delay: 1000 } },
        );
        return document;
    }


    findAll() {
        return this.prisma.document.findMany({
            orderBy: { createdAt: 'desc' }
        })
    }

    async getFile(id: number) {
        if (!Number.isInteger(id)) {
            throw new BadRequestException('Invalid document id');
        }
        const document = await this.prisma.document.findUnique({ where: { id } });
        if (!document) {
            throw new NotFoundException('Document not found');
        }
        try {
            const data = await readFile(join(process.cwd(), document.filePath));
            return { data, name: document.fileName, mimeType: document.mimeType };
        } catch {
            throw new NotFoundException('File not found');
        }
    }

    delete(id: number) {
        return this.prisma.document.delete({
            where: { id },
        });
    }

    async updateCategory(id: number, category: string) {
        if (!CATEGORIES.includes(category as Category)) {
            throw new BadRequestException('Invalid category');
        }
        return this.prisma.document.update({
            where: { id },
            data: { category, status: 'classified' },
        });
    }
}
