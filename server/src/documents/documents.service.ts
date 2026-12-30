import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DocumentsService {
    constructor(private prisma: PrismaService) { }

    create(name:string, content:string) {
        return this.prisma.document.create({data:{name,content}})
    }

    findAll() {
        return this.prisma.document.findMany({
            orderBy: { createdAt: 'desc' }
        })
    }

    delete(id:number) {
        return this.prisma.document.delete({
            where: {id},
        });
    }
}
