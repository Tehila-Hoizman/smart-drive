import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { ClassificationService } from './classification.service';

@Processor('documents')
export class DocumentsProcessor extends WorkerHost {
  constructor(private prisma: PrismaService, private classification: ClassificationService,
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

    console.log(
      `Document ${documentId}: ${result.category} (${result.confidence}) - ${result.summary}`,
    );
  }
}