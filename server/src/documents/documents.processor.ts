import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { ClassificationService } from './classification.service';
import { ChunkingService } from './chunking.service';
import { EmbeddingService } from './embedding.service';

@Processor('documents')
export class DocumentsProcessor extends WorkerHost {
  constructor(private prisma: PrismaService, private classification: ClassificationService, private chunking: ChunkingService, private embedding: EmbeddingService,


  ) {
    super();
  }

  async process(job: Job<{ documentId: number }>) {
    const { documentId } = job.data;
    console.log(`Processing document ${documentId}`);

    await this.prisma.document.update({
      where: { id: documentId },
      data: { status: 'processing' },
    });

    const document = await this.prisma.document.findUniqueOrThrow({
      where: { id: documentId },
    });

    let result;
    try {
      result = await this.classification.classify(document.content);
    } catch (error) {
      console.error('Classification failed:', error);
      throw error;
    }

    await this.prisma.document.update({
      where: { id: documentId },
      data: {
        category: result.category,
        summary: result.summary,
        confidence: result.confidence,
        status:
          result.category !== 'other' && result.confidence >= 0.7
            ? 'classified'
            : 'needs_review',
      },
    });

    const chunks = this.chunking.chunkText(document.content);

    await this.prisma.chunk.deleteMany({
      where: { documentId },
    });

    for (let index = 0; index < chunks.length; index++) {
      const content = chunks[index];
      const embedding = await this.embedding.embed(content);
      const vector = `[${embedding.join(',')}]`;

      await this.prisma.$executeRaw`
    INSERT INTO "Chunk" ("documentId", "index", content, embedding)
    VALUES (${documentId}, ${index}, ${content}, ${vector}::vector)
  `;
    }

    console.log(`Document ${documentId}: ${chunks.length} chunks embedded`);

    console.log(
      `Document ${documentId}: ${result.category} (${result.confidence}) - ${result.summary}`,
    );

  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<{ documentId: number }> | undefined) {
    // BullMQ emits 'failed' after every attempt; finishedOn is set only after the last one
    if (!job?.finishedOn) return;

    const { documentId } = job.data;
    try {
      // The status filter keeps a category the user already chose manually
      await this.prisma.document.updateMany({
        where: { id: documentId, status: { in: ['new', 'processing'] } },
        data: { status: 'failed' },
      });
    } catch (error) {
      console.error(`Could not mark document ${documentId} as failed:`, error);
    }
  }
}
