export interface ParsedPdfPage {
  pageNumber: number;
  text: string;
}

export interface ChunkRecord {
  pageNumber: number;
  chunkIndex: number;
  text: string;
}

export interface RetrievedChunk {
  id: string;
  documentId: string;
  documentTitle: string;
  pageNumber: number;
  chunkIndex: number;
  text: string;
  similarity: number;
}

export interface CitationDto {
  sourceId: number;
  documentId: string;
  documentTitle: string;
  pageNumber: number;
  chunkIndex: number;
  excerpt: string;
  similarity: number;
}

export interface QueryAnswer {
  answer: string;
  citations: CitationDto[];
}
