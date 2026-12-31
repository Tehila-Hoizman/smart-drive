import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { BullModule } from '@nestjs/bullmq';
import { DocumentsProcessor } from './documents.processor';
import { ClassificationService } from './classification.service';
import { ChunkingService } from './chunking.service';
import { EmbeddingService } from './embedding.service';
import { SearchService } from './search.service';
import { ChatService } from './chat.service';

@Module({
  imports: [BullModule.registerQueue({
    name: 'documents',
  }),],
  controllers: [DocumentsController],
  providers: [DocumentsService, DocumentsProcessor, ClassificationService, ChunkingService, EmbeddingService, SearchService, ChatService ],
})
export class DocumentsModule { }
