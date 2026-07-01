import { Injectable } from '@nestjs/common';
import { ChunkRecord, ParsedPdfPage } from './types';

const DEFAULT_CHUNK_SIZE = 4200;
const DEFAULT_OVERLAP = 500;

@Injectable()
export class ChunkingService {
  chunkPages(
    pages: ParsedPdfPage[],
    chunkSize = DEFAULT_CHUNK_SIZE,
    overlap = DEFAULT_OVERLAP,
  ): ChunkRecord[] {
    return pages.flatMap((page) => this.chunkPage(page, chunkSize, overlap));
  }

  private chunkPage(page: ParsedPdfPage, chunkSize: number, overlap: number): ChunkRecord[] {
    const sanitized = page.text.replace(/\s+/g, ' ').trim();
    if (!sanitized) {
      return [];
    }

    const chunks: ChunkRecord[] = [];
    let cursor = 0;
    let chunkIndex = 0;

    while (cursor < sanitized.length) {
      const end = Math.min(cursor + chunkSize, sanitized.length);
      const chunkText = sanitized.slice(cursor, end).trim();

      if (chunkText) {
        chunks.push({
          pageNumber: page.pageNumber,
          chunkIndex,
          text: chunkText,
        });
        chunkIndex += 1;
      }

      if (end >= sanitized.length) {
        break;
      }

      cursor = Math.max(end - overlap, cursor + 1);
    }

    return chunks;
  }
}
