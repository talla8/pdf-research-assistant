import { useEffect, useState } from 'react';
import { fetchDocuments, queryDocument, uploadDocument } from './api';
import { ChatPanel } from './components/ChatPanel';
import { DocumentList } from './components/DocumentList';
import { UploadPanel } from './components/UploadPanel';
import { DocumentSummary } from './types';

export default function App() {
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    loadDocuments().catch((loadError) => {
      setError(loadError instanceof Error ? loadError.message : 'Failed to load documents.');
    });
  }, []);

  async function loadDocuments() {
    const nextDocuments = await fetchDocuments();
    setDocuments(nextDocuments);
    setSelectedDocumentId((current) => current ?? nextDocuments[0]?.id ?? null);
  }

  async function handleUpload(file: File) {
    setError('');
    const created = await uploadDocument(file);
    setDocuments((current) => [created, ...current]);
    setSelectedDocumentId(created.id);
  }

  async function handleQuestion(question: string) {
    if (!selectedDocumentId) {
      throw new Error('Select a document first.');
    }

    setError('');
    return queryDocument(selectedDocumentId, question);
  }

  const selectedDocument = documents.find((document) => document.id === selectedDocumentId);

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">PDF Research Assistant</p>
        <h1>Citation-first answers grounded in your uploaded PDFs.</h1>
        <p className="hero-copy">
          Upload a document, retrieve semantically relevant chunks, and answer questions without
          leaving the evidence trail behind.
        </p>
      </section>

      {error ? <div className="error-banner">{error}</div> : null}

      <div className="layout-grid">
        <div className="left-column">
          <UploadPanel onUpload={handleUpload} />
          <DocumentList
            documents={documents}
            selectedDocumentId={selectedDocumentId}
            onSelect={setSelectedDocumentId}
          />
        </div>
        <ChatPanel
          selectedDocumentTitle={selectedDocument?.title}
          disabled={!selectedDocumentId}
          onSubmitQuestion={handleQuestion}
        />
      </div>
    </main>
  );
}
