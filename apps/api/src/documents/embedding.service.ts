import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';

@Injectable()
export class EmbeddingService {
  private readonly vectorSize = Number(process.env.EMBEDDING_VECTOR_SIZE ?? 1536);

  async generateEmbedding(text: string): Promise<number[]> {
    const provider = process.env.EMBEDDING_PROVIDER ?? 'dummy';
    if (provider === 'dummy') {
      return this.generateDeterministicEmbedding(text);
    }

    throw new Error(`Embedding provider "${provider}" is not configured.`);
  }

  toSqlVectorLiteral(values: number[]): string {
    return `[${values.map((value) => value.toFixed(8)).join(',')}]`;
  }

  private generateDeterministicEmbedding(text: string): number[] {
    const normalized = text.toLowerCase().trim();
    const vector = Array.from({ length: this.vectorSize }, () => 0);

    normalized.split(/\W+/).filter(Boolean).forEach((token) => {
      const hash = createHash('sha256').update(token).digest();
      const slot = hash.readUInt16BE(0) % this.vectorSize;
      const sign = hash[2] % 2 === 0 ? 1 : -1;
      vector[slot] += sign * ((hash[3] / 255) + 0.25);
    });

    const magnitude = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
    return vector.map((value) => value / magnitude);
  }
}
