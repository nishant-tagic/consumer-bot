import { Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import type { Cache } from 'cache-manager';
import { LoggerContext } from '../../../../logger/logger.decorator';
import { AppLoggerService } from '../../../../logger/logger.service';

@Injectable()
@LoggerContext('RedisMemory')
export class RedisMemory {
  constructor(
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    private readonly logger: AppLoggerService,
  ) {}

  async getHistory(sessionId: string, limit: number = 10): Promise<string[]> {
    const key = `conversation:${sessionId}`;
    const history = await this.cacheManager.get<string[]>(key);
    
    if (!history) {
      this.logger.log(`No conversation history found for session: ${sessionId}`);
      return [];
    }

    // Return last N messages
    return history.slice(-limit);
  }

  async saveMessage(sessionId: string, message: string, response: string): Promise<void> {
    const key = `conversation:${sessionId}`;
    const existing = await this.getHistory(sessionId, 100);
    
    const updated = [...existing, `User: ${message}`, `Assistant: ${response}`];
    
    // Keep only last 50 messages (25 exchanges)
    const trimmed = updated.slice(-50);
    
    await this.cacheManager.set(key, trimmed, 3600000); // 1 hour TTL
    this.logger.log(`Saved message to Redis for session: ${sessionId}`);
  }

  async clear(sessionId: string): Promise<void> {
    const key = `conversation:${sessionId}`;
    await this.cacheManager.del(key);
    this.logger.log(`Cleared Redis memory for session: ${sessionId}`);
  }
}

