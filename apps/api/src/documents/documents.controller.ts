import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import multer from 'multer';
import { QueryDocumentDto } from './dto/query-document.dto';
import { DocumentsService } from './documents.service';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: multer.memoryStorage(),
      limits: {
        fileSize: 20 * 1024 * 1024,
      },
    }),
  )
  upload(@UploadedFile() file: Express.Multer.File) {
    return this.documentsService.uploadDocument(file);
  }

  @Get()
  listDocuments() {
    return this.documentsService.listDocuments();
  }

  @Get(':documentId')
  getDocument(@Param('documentId', ParseUUIDPipe) documentId: string) {
    return this.documentsService.getDocument(documentId);
  }

  @Get(':documentId/chunks')
  getDocumentChunks(@Param('documentId', ParseUUIDPipe) documentId: string) {
    return this.documentsService.getDocumentChunks(documentId);
  }

  @Post(':documentId/query')
  queryDocument(
    @Param('documentId', ParseUUIDPipe) documentId: string,
    @Body() dto: QueryDocumentDto,
  ) {
    return this.documentsService.queryDocument(documentId, dto);
  }
}
