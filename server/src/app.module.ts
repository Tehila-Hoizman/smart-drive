import { ConfigModule } from '@nestjs/config';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DocumentsModule } from './documents/documents.module';
import { PrismaModule } from './prisma/prisma.module';
import { BullModule } from '@nestjs/bullmq';

@Module({
  imports: [DocumentsModule, PrismaModule, BullModule.forRoot({
    connection: {
      host: 'localhost',
      port: 6379,
    },
  }),],
  controllers: [AppController,],
  providers: [AppService],

})
export class AppModule { }
