import { Injectable } from '@nestjs/common';
import { LoggerContext } from '../../../logger/logger.decorator';
import { AppLoggerService } from '../../../logger/logger.service';
import { RedisMemory } from './memory/redis.memory';
import { MongoMemory } from './memory/mongo.memory';
import { VectorMemory } from './memory/vector.memory';

export interface CombinedContext {
  conversationHistory: string[];
  vectorContext: string[];
  metadata: Record<string, unknown>;
}

@Injectable()
@LoggerContext('ContextManager')
export class ContextManager {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly redisMemory: RedisMemory,
    private readonly mongoMemory: MongoMemory,
    private readonly vectorMemory: VectorMemory,
  ) {}

  async getContext(sessionId: string, query: string): Promise<CombinedContext> {
    this.logger.log(`Fetching combined context for session: ${sessionId}`);

    // Fetch from all memory sources in parallel
    const [conversationHistory, vectorContext, metadata] = await Promise.all([
      this.redisMemory.getHistory(sessionId),
      this.vectorMemory.searchSimilar(query),
      this.mongoMemory.getMetadata(sessionId),
    ]);

    return {
      conversationHistory,
      vectorContext,
      metadata: metadata || {},
    };
  }

  async saveContext(sessionId: string, message: string, response: string): Promise<void> {
    this.logger.log(`Saving context for session: ${sessionId}`);

    // Save to all memory sources in parallel
    await Promise.all([
      this.redisMemory.saveMessage(sessionId, message, response),
      this.mongoMemory.saveMessage(sessionId, message, response),
      this.vectorMemory.saveEmbedding(sessionId, message, response),
    ]);
  }

  async clearContext(sessionId: string): Promise<void> {
    this.logger.log(`Clearing all context for session: ${sessionId}`);

    await Promise.all([
      this.redisMemory.clear(sessionId),
      this.mongoMemory.clear(sessionId),
      this.vectorMemory.clear(sessionId),
    ]);
  }
}

