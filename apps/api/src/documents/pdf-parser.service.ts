import { BadRequestException, Injectable } from '@nestjs/common';
import type { TextItem } from 'pdfjs-dist/types/src/display/api';
import { ParsedPdfPage } from './types';

@Injectable()
export class PdfParserService {
  async parse(buffer: Buffer): Promise<ParsedPdfPage[]> {
    const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const pdf = await getDocument({ data: new Uint8Array(buffer) }).promise;
    const pages: ParsedPdfPage[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const text = content.items
        .map((item) => ('str' in item ? (item as TextItem).str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (text) {
        pages.push({ pageNumber, text });
      }
    }

    if (pages.length === 0) {
      throw new BadRequestException('The uploaded PDF does not contain extractable text.');
    }

    return pages;
  }
}
