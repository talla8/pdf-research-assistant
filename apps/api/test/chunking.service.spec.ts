import { ChunkingService } from '../src/documents/chunking.service';

describe('ChunkingService', () => {
  it('preserves page numbers while splitting chunks', () => {
    const service = new ChunkingService();
    const chunks = service.chunkPages(
      [
        { pageNumber: 2, text: 'A'.repeat(120) },
        { pageNumber: 3, text: 'B'.repeat(120) },
      ],
      100,
      10,
    );

    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks.every((chunk) => [2, 3].includes(chunk.pageNumber))).toBe(true);
    expect(chunks[0].pageNumber).toBe(2);
    expect(chunks.at(-1)?.pageNumber).toBe(3);
  });
});
