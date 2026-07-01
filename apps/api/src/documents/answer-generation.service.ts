import { Injectable } from '@nestjs/common';
import { CitationDto, QueryAnswer, RetrievedChunk } from './types';

const NOT_ENOUGH_INFO =
  'I could not find enough information in the uploaded document to answer this question.';

@Injectable()
export class AnswerGenerationService {
  async generateAnswer(question: string, chunks: RetrievedChunk[]): Promise<QueryAnswer> {
    const summaryQuestion = this.isSummaryQuestion(question);
    const minimumSimilarity = summaryQuestion ? 0.08 : 0.18;
    const strongChunks = chunks.filter((chunk) => chunk.similarity >= minimumSimilarity);
    const selectedChunks =
      strongChunks.length > 0 ? strongChunks : summaryQuestion ? chunks.slice(0, 2) : [];

    if (selectedChunks.length === 0) {
      return {
        answer: NOT_ENOUGH_INFO,
        citations: [],
      };
    }

    const citations = selectedChunks.map<CitationDto>((chunk, index) => ({
      sourceId: index + 1,
      documentId: chunk.documentId,
      documentTitle: chunk.documentTitle,
      pageNumber: chunk.pageNumber,
      chunkIndex: chunk.chunkIndex,
      excerpt: this.makeExcerpt(chunk.text),
      similarity: Number(chunk.similarity.toFixed(3)),
    }));

    const answer = this.generateExtractiveAnswer(question, citations);
    return { answer, citations };
  }

  buildSystemPrompt(): string {
    return 'You are a PDF research assistant. Answer the user using only the provided context chunks. Every factual claim must include a citation marker like [Source 1]. If the answer is not clearly supported by the context, say the document does not provide enough information. Do not use outside knowledge. Do not invent citations.';
  }

  buildUserPrompt(question: string, chunks: RetrievedChunk[]): string {
    const sources = chunks
      .map(
        (chunk, index) =>
          `Source ${index + 1} | Page ${chunk.pageNumber}\n${chunk.text}`,
      )
      .join('\n\n');

    return `Question:\n${question}\n\nContext:\n${sources}`;
  }

  private generateExtractiveAnswer(question: string, citations: CitationDto[]): string {
    const lead = citations
      .slice(0, 2)
      .map((citation) => `${citation.excerpt} [Source ${citation.sourceId}]`)
      .join(' ');

    if (!lead) {
      return NOT_ENOUGH_INFO;
    }

    return `Based on the uploaded document, the best-supported answer to "${question}" is: ${lead}`;
  }

  private makeExcerpt(text: string): string {
    return text.length > 240 ? `${text.slice(0, 237).trim()}...` : text;
  }

  private isSummaryQuestion(question: string): boolean {
    return /\b(summary|summarize|overview|main idea|what is this|what does this|what is .* about|talking about)\b/i.test(
      question,
    );
  }
}
