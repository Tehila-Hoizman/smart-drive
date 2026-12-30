import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

@Processor('documents')
export class DocumentsProcessor extends WorkerHost {
  constructor(private prisma: PrismaService) {
    super();
  }

  async process(job: Job<{ documentId: number }>) {
    const { documentId } = job.data;
    console.log(`Processing document ${documentId}`);

    await this.prisma.document.update({
      where: { id: documentId },
      data: { status: 'processing' },
    });

    await this.prisma.document.update({
      where: { id: documentId },
      data: { status: 'classified' },
    });

    console.log(`Document ${documentId} classified`);
  }
}