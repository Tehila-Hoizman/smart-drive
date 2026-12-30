import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { BullModule } from '@nestjs/bullmq';
import { DocumentsProcessor } from './documents.processor';

@Module({
  imports: [BullModule.registerQueue({
    name: 'documents',
  }),],
  controllers: [DocumentsController],
  providers: [DocumentsService, DocumentsProcessor],
})
export class DocumentsModule { }
