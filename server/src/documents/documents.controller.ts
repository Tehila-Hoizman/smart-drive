import { Controller, Delete, Get, Param, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('documents')
export class DocumentsController {

    constructor(private documentsService: DocumentsService) { }

    @Get()
    findAll() {
        return this.documentsService.findAll();
    }

    @Post()
    @UseInterceptors(FileInterceptor('file'))
    create(@UploadedFile() file: Express.Multer.File) {
        return this.documentsService.create(file)
    }

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.documentsService.delete(Number(id));
    }
}
