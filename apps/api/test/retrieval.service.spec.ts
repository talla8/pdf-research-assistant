import { RetrievalService } from '../src/documents/retrieval.service';

describe('RetrievalService', () => {
  it('only returns chunks from the selected document', async () => {
    const prisma = {
      $queryRawUnsafe: jest.fn().mockResolvedValue([
        {
          id: 'chunk-1',
          documentId: 'doc-1',
          documentTitle: 'one.pdf',
          pageNumber: 1,
          chunkIndex: 0,
          text: 'Selected document text',
          similarity: 0.71,
        },
      ]),
    };
    const embeddingService = {
      generateEmbedding: jest.fn().mockResolvedValue([0.1, 0.2]),
      toSqlVectorLiteral: jest.fn().mockReturnValue('[0.1,0.2]'),
    };

    const service = new RetrievalService(prisma as never, embeddingService as never);
    const results = await service.retrieveRelevantChunks('doc-1', 'selected question');

    expect(prisma.$queryRawUnsafe).toHaveBeenCalled();
    expect(results).toHaveLength(1);
    expect(results[0].documentId).toBe('doc-1');
  });
});
