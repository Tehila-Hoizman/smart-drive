import { Controller, Delete, Get, Param, Post, UseInterceptors, UploadedFile, Patch, Body } from '@nestjs/common';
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

    @Patch(':id')
    updateCategory(
        @Param('id') id: string,
        @Body() body: { category: string },
    ) {
        return this.documentsService.updateCategory(Number(id), body.category);
    }
}
