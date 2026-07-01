import { DocumentSummary } from '../types';

interface DocumentListProps {
  documents: DocumentSummary[];
  selectedDocumentId: string | null;
  onSelect: (documentId: string) => void;
}

export function DocumentList({
  documents,
  selectedDocumentId,
  onSelect,
}: DocumentListProps) {
  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Library</p>
          <h2>Uploaded documents</h2>
        </div>
        <span className="count-badge">{documents.length}</span>
      </div>
      <div className="document-grid">
        {documents.map((document) => {
          const selected = selectedDocumentId === document.id;
          return (
            <button
              key={document.id}
              className={`document-card ${selected ? 'is-selected' : ''}`}
              onClick={() => onSelect(document.id)}
              type="button"
            >
              <strong>{document.title}</strong>
              <span>{new Date(document.createdAt).toLocaleString()}</span>
              <span>{Math.round(document.size / 1024)} KB</span>
              <span>{document._count?.chunks ?? 0} chunks</span>
            </button>
          );
        })}
        {documents.length === 0 ? (
          <div className="empty-state">No documents uploaded yet.</div>
        ) : null}
      </div>
    </section>
  );
}
