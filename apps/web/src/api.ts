import { DocumentSummary, QueryResponse } from './types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.message ?? 'Request failed.');
  }

  return response.json() as Promise<T>;
}

export async function fetchDocuments(): Promise<DocumentSummary[]> {
  return request<DocumentSummary[]>('/documents');
}

export async function uploadDocument(file: File): Promise<DocumentSummary> {
  const formData = new FormData();
  formData.append('file', file);

  return request<DocumentSummary>('/documents/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function queryDocument(documentId: string, question: string): Promise<QueryResponse> {
  return request<QueryResponse>(`/documents/${documentId}/query`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ question }),
  });
}
