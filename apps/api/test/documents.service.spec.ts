import { BadRequestException } from '@nestjs/common';
import { DocumentsService } from '../src/documents/documents.service';

describe('DocumentsService upload validation', () => {
  it('rejects non-PDF uploads', () => {
    const service = new DocumentsService(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );

    expect(() =>
      service.ensurePdfUpload({
        mimetype: 'text/plain',
      } as never),
    ).toThrow(BadRequestException);
  });
});
