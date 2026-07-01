import { Injectable } from '@nestjs/common';
import { EmbeddingService } from './embedding.service';
import { PrismaService } from './prisma.service';
import { RetrievedChunk } from './types';

interface RawRetrievedChunk {
  id: string;
  documentId: string;
  documentTitle: string;
  pageNumber: number;
  chunkIndex: number;
  text: string;
  similarity: number;
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'about',
  'can',
  'does',
  'for',
  'how',
  'in',
  'is',
  'it',
  'of',
  'on',
  'or',
  'pdf',
  'tell',
  'talking',
  'that',
  'the',
  'this',
  'to',
  'what',
  'with',
]);

@Injectable()
export class RetrievalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly embeddingService: EmbeddingService,
  ) {}

  async retrieveRelevantChunks(documentId: string, question: string, limit = 5): Promise<RetrievedChunk[]> {
    const embedding = await this.embeddingService.generateEmbedding(question);
    const vectorLiteral = this.embeddingService.toSqlVectorLiteral(embedding);
    const normalizedQuestionTerms = this.extractTerms(question);
    const rows = (await this.prisma.$queryRawUnsafe(
      `
      SELECT
        dc.id,
        dc."documentId",
        d.title AS "documentTitle",
        dc."pageNumber",
        dc."chunkIndex",
        dc.text,
        1 - (dc.embedding <=> $2::vector) AS similarity
      FROM "DocumentChunk" dc
      INNER JOIN "Document" d ON d.id = dc."documentId"
      WHERE dc."documentId" = $1
      ORDER BY dc.embedding <=> $2::vector
      LIMIT $3;
      `,
      documentId,
      vectorLiteral,
      limit * 3,
    )) as RawRetrievedChunk[];

    return rows
      .map((row) => ({
        ...row,
        similarity: this.combineScores(
          Math.max(row.similarity, 0),
          this.computeLexicalScore(normalizedQuestionTerms, row.text),
        ),
      }))
      .sort((left, right) => right.similarity - left.similarity)
      .filter((row, index) => row.similarity >= 0.08 || index < 3)
      .slice(0, limit);
  }

  private combineScores(vectorScore: number, lexicalScore: number): number {
    return Number((vectorScore * 0.55 + lexicalScore * 0.45).toFixed(3));
  }

  private computeLexicalScore(questionTerms: string[], chunkText: string): number {
    if (questionTerms.length === 0) {
      return 0;
    }

    const chunkTerms = new Set(this.extractTerms(chunkText));
    const overlapCount = questionTerms.filter((term) => chunkTerms.has(term)).length;
    return overlapCount / questionTerms.length;
  }

  private extractTerms(text: string): string[] {
    return text
      .toLowerCase()
      .split(/\W+/)
      .map((term) => term.trim())
      .filter((term) => term.length > 2 && !STOP_WORDS.has(term));
  }
}
