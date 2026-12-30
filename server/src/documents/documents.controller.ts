import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { DocumentsService } from './documents.service';

@Controller('documents')
export class DocumentsController {

    constructor(private documentsService: DocumentsService) { }

    @Get()
    findAll() {
        return this.documentsService.findAll();
    }

    @Post()
    create (@Body() body:{name: string, content: string}) {
        return this.documentsService.create(body.name, body.content);
    }

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.documentsService.delete(Number(id));
    }
}
