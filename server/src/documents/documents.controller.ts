import { Controller, Delete, Get, Param, Post, UseInterceptors, UploadedFile, Patch, Body, Query, StreamableFile } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { SearchService } from './search.service';
import { ChatService } from './chat.service';

@Controller('documents')
export class DocumentsController {

    constructor(private documentsService: DocumentsService, private searchService: SearchService, private chatService: ChatService) { }

    @Get()
    findAll() {
        return this.documentsService.findAll();
    }

    @Post()
    @UseInterceptors(FileInterceptor('file'))
    create(@UploadedFile() file: Express.Multer.File) {
        return this.documentsService.create(file)
    }

    @Post('ask')
    ask(@Body('question') question: string) {
        return this.chatService.ask(question);
    }

    @Get('search')
    search(@Query('q') q: string) {
        return this.searchService.search(q);
    }

    @Get(':id/file')
    async getFile(@Param('id') id: string) {
        const file = await this.documentsService.getFile(Number(id));
        return new StreamableFile(file.data, {
            type: file.mimeType === 'text/plain' ? 'text/plain; charset=utf-8' : file.mimeType,
            // inline opens the file in the browser instead of downloading it
            disposition: `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        });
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
