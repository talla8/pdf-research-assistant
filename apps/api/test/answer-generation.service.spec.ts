import { AnswerGenerationService } from '../src/documents/answer-generation.service';

describe('AnswerGenerationService', () => {
  it('returns citations when strong context is available', async () => {
    const service = new AnswerGenerationService();
    const result = await service.generateAnswer('What is the topic?', [
      {
        id: '1',
        documentId: 'doc-1',
        documentTitle: 'example.pdf',
        pageNumber: 4,
        chunkIndex: 12,
        text: 'The document explains the main topic in this section with enough detail.',
        similarity: 0.82,
      },
    ]);

    expect(result.citations).toHaveLength(1);
    expect(result.answer).toContain('[Source 1]');
  });

  it('returns not enough information when context is weak', async () => {
    const service = new AnswerGenerationService();
    const result = await service.generateAnswer('What is the topic?', [
      {
        id: '1',
        documentId: 'doc-1',
        documentTitle: 'example.pdf',
        pageNumber: 4,
        chunkIndex: 12,
        text: 'Barely related sentence.',
        similarity: 0.1,
      },
    ]);

    expect(result.citations).toHaveLength(0);
    expect(result.answer).toContain('could not find enough information');
  });
});
