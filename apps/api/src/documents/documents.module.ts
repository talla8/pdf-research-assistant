import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { PdfParserService } from './pdf-parser.service';
import { ChunkingService } from './chunking.service';
import { EmbeddingService } from './embedding.service';
import { RetrievalService } from './retrieval.service';
import { AnswerGenerationService } from './answer-generation.service';
import { PrismaService } from './prisma.service';

@Module({
  controllers: [DocumentsController],
  providers: [
    DocumentsService,
    PdfParserService,
    ChunkingService,
    EmbeddingService,
    RetrievalService,
    AnswerGenerationService,
    PrismaService,
  ],
})
export class DocumentsModule {}
