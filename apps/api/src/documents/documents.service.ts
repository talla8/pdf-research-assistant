import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { QueryDocumentDto } from './dto/query-document.dto';
import { AnswerGenerationService } from './answer-generation.service';
import { ChunkingService } from './chunking.service';
import { EmbeddingService } from './embedding.service';
import { PdfParserService } from './pdf-parser.service';
import { PrismaService } from './prisma.service';
import { RetrievalService } from './retrieval.service';

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pdfParserService: PdfParserService,
    private readonly chunkingService: ChunkingService,
    private readonly embeddingService: EmbeddingService,
    private readonly retrievalService: RetrievalService,
    private readonly answerGenerationService: AnswerGenerationService,
  ) {}

  async uploadDocument(file: Express.Multer.File) {
    this.ensurePdfUpload(file);

    const pages = await this.pdfParserService.parse(file.buffer);
    const chunks = this.chunkingService.chunkPages(pages);

    if (chunks.length === 0) {
      throw new BadRequestException('The uploaded PDF does not contain usable content.');
    }

    const document = await this.prisma.document.create({
      data: {
        title: file.originalname,
        fileName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
      },
    });

    for (const chunk of chunks) {
      const embedding = await this.embeddingService.generateEmbedding(chunk.text);
      const vectorLiteral = this.embeddingService.toSqlVectorLiteral(embedding);

      await this.prisma.$executeRawUnsafe(
        `
          INSERT INTO "DocumentChunk" (
            "id",
            "documentId",
            "pageNumber",
            "chunkIndex",
            "text",
            "embedding",
            "createdAt"
          )
          VALUES (
            gen_random_uuid(),
            $1,
            $2,
            $3,
            $4,
            $5::vector,
            NOW()
          );
        `,
        document.id,
        chunk.pageNumber,
        chunk.chunkIndex,
        chunk.text,
        vectorLiteral,
      );
    }

    return this.getDocument(document.id);
  }

  async listDocuments() {
    return this.prisma.document.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getDocument(documentId: string) {
    const document = await this.prisma.document.findUnique({
      where: { id: documentId },
      include: {
        _count: {
          select: { chunks: true },
        },
      },
    });

    if (!document) {
      throw new NotFoundException('Document not found.');
    }

    return document;
  }

  async getDocumentChunks(documentId: string) {
    await this.getDocument(documentId);

    return this.prisma.$queryRawUnsafe(
      `
        SELECT
          id,
          "documentId",
          "pageNumber",
          "chunkIndex",
          text,
          "createdAt"
        FROM "DocumentChunk"
        WHERE "documentId" = $1
        ORDER BY "pageNumber" ASC, "chunkIndex" ASC;
      `,
      documentId,
    );
  }

  async queryDocument(documentId: string, dto: QueryDocumentDto) {
    await this.getDocument(documentId);

    const chunks = await this.retrievalService.retrieveRelevantChunks(documentId, dto.question, 5);
    const result = await this.answerGenerationService.generateAnswer(dto.question, chunks);

    await this.prisma.queryLog.create({
      data: {
        documentId,
        question: dto.question,
        answer: result.answer,
        citations: result.citations as unknown as Prisma.InputJsonValue,
      },
    });

    return result;
  }

  ensurePdfUpload(file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('A PDF file is required.');
    }

    if (file.mimetype !== 'application/pdf') {
      throw new BadRequestException('Only PDF uploads are supported.');
    }
  }
}
