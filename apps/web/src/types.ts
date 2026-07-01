export interface DocumentSummary {
  id: string;
  title: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
  _count?: {
    chunks: number;
  };
}

export interface Citation {
  sourceId: number;
  documentId: string;
  documentTitle: string;
  pageNumber: number;
  chunkIndex: number;
  excerpt: string;
  similarity: number;
}

export interface QueryResponse {
  answer: string;
  citations: Citation[];
}
