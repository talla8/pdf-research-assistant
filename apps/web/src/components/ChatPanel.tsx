import { FormEvent, useState } from 'react';
import { Citation, QueryResponse } from '../types';

interface ChatPanelProps {
  selectedDocumentTitle?: string;
  disabled: boolean;
  onSubmitQuestion: (question: string) => Promise<QueryResponse>;
}

function renderAnswerWithMarkers(answer: string, onJump: (sourceId: number) => void) {
  const parts = answer.split(/(\[Source \d+\])/g);
  return parts.map((part, index) => {
    const match = part.match(/\[Source (\d+)\]/);
    if (!match) {
      return <span key={`${part}-${index}`}>{part}</span>;
    }

    const sourceId = Number(match[1]);
    return (
      <button
        key={`${part}-${index}`}
        type="button"
        className="citation-inline"
        onClick={() => onJump(sourceId)}
      >
        {part}
      </button>
    );
  });
}

export function ChatPanel({
  selectedDocumentTitle,
  disabled,
  onSubmitQuestion,
}: ChatPanelProps) {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<QueryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeSourceId, setActiveSourceId] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!question.trim()) {
      return;
    }

    setIsLoading(true);
    setActiveSourceId(null);
    setError('');

    try {
      const result = await onSubmitQuestion(question.trim());
      setResponse(result);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Question failed.');
    } finally {
      setIsLoading(false);
    }
  }

  function jumpToCitation(sourceId: number) {
    setActiveSourceId(sourceId);
    document.getElementById(`citation-${sourceId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }

  return (
    <section className="panel chat-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Research Chat</p>
          <h2>{selectedDocumentTitle ?? 'Select a document to start'}</h2>
        </div>
      </div>

      <form className="question-form" onSubmit={handleSubmit}>
        <textarea
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask a question grounded in the selected PDF..."
          disabled={disabled || isLoading}
        />
        <button type="submit" disabled={disabled || isLoading}>
          {isLoading ? 'Answering...' : 'Ask'}
        </button>
      </form>

      <div className="answer-panel">
        <p className="answer-label">Answer</p>
        {error ? <p className="inline-error">{error}</p> : null}
        <div className="answer-copy">
          {response ? renderAnswerWithMarkers(response.answer, jumpToCitation) : 'No answer yet.'}
        </div>
      </div>

      <div className="citation-list">
        {(response?.citations ?? []).map((citation: Citation) => (
          <article
            key={citation.sourceId}
            id={`citation-${citation.sourceId}`}
            className={`citation-card ${activeSourceId === citation.sourceId ? 'is-active' : ''}`}
          >
            <div className="citation-header">
              <span>Source {citation.sourceId}</span>
              <span>Page {citation.pageNumber}</span>
            </div>
            <strong>{citation.documentTitle}</strong>
            <p>{citation.excerpt}</p>
            <small>Similarity: {citation.similarity}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
