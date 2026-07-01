# PDF Research Assistant

Full-stack PDF question answering app built with React, NestJS, PostgreSQL, and pgvector. Users upload PDFs, ask questions against a selected document, and receive answers that must stay grounded in retrieved document chunks with explicit citations.

## Tech Stack

- Frontend: React + TypeScript + Vite
- Backend: NestJS + TypeScript
- Database: PostgreSQL + pgvector
- ORM: Prisma
- PDF parsing: `pdfjs-dist`
- Embeddings: provider abstraction with deterministic fallback implementation
- Answer generation: citation-first service abstraction with strict prompt helpers

## Project Structure

```text
PDF Research Assistant/
  apps/
    api/   NestJS backend + Prisma schema + tests
    web/   React frontend
  docker-compose.yml
```

## Environment Variables

Copy `.env.example` to `.env` at the repository root.

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/pdf_research_assistant?schema=public"
PORT=3000
CORS_ORIGIN="http://localhost:5173"
UPLOAD_DIR="./uploads"
EMBEDDING_PROVIDER="dummy"
EMBEDDING_VECTOR_SIZE=1536
LLM_PROVIDER="dummy"
OPENAI_API_KEY=""
```

## Setup

1. Install dependencies from the repository root:

```bash
npm install
```

2. Start PostgreSQL with pgvector:

```bash
docker compose up -d
```

3. Generate the Prisma client and run the migration:

```bash
cd apps/api
npm run prisma:generate
npm run prisma:migrate
```

4. Run the backend:

```bash
cd apps/api
npm run dev
```

5. Run the frontend in a second terminal:

```bash
cd apps/web
npm run dev
```

## API

### `POST /documents/upload`

Accepts a multipart form upload with a `file` field. The backend validates the MIME type, parses the PDF page by page, chunks the extracted text, generates embeddings, and stores the chunks with page metadata.

### `GET /documents`

Returns uploaded documents for the library view.

### `GET /documents/:documentId`

Returns a single document with chunk count metadata.

### `GET /documents/:documentId/chunks`

Debug endpoint for inspecting stored chunks.

### `POST /documents/:documentId/query`

Request:

```json
{
  "question": "What is the main idea of the document?"
}
```

Response:

```json
{
  "answer": "Based on the uploaded document, the best-supported answer is ... [Source 1]",
  "citations": [
    {
      "sourceId": 1,
      "documentId": "uuid",
      "documentTitle": "example.pdf",
      "pageNumber": 4,
      "chunkIndex": 12,
      "excerpt": "Relevant excerpt from the PDF...",
      "similarity": 0.82
    }
  ]
}
```

If retrieval is weak, the API returns:

```json
{
  "answer": "I could not find enough information in the uploaded document to answer this question.",
  "citations": []
}
```

## How Citations Work

- Each retrieved chunk is scoped to the selected document only.
- The answer generation layer only uses retrieved chunks.
- Citation markers are rendered as `[Source N]`.
- Every citation includes the document title, document id, page number, chunk index, excerpt, and similarity score.

## Testing

Run all tests from the repository root:

```bash
npm test
```

Current backend coverage includes:

- Chunking preserves page numbers
- Retrieval stays scoped to the selected document
- Answer generation returns citations for strong context
- Answer generation returns the fallback message for weak context
- Upload validation rejects non-PDF files

## Future Improvements

- Replace the deterministic embedding provider with OpenAI or another production embedding model
- Replace extractive fallback answer generation with an LLM provider implementation using the included strict prompts
- Add PDF preview rendering so citation clicks can jump to a visual page view
- Add authentication and per-user document ownership
- Batch chunk inserts and embedding generation for higher throughput
