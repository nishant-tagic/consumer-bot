import { Injectable } from '@nestjs/common';
import { LoggerContext } from '../../logger/logger.decorator';
import { AppLoggerService } from '../../logger/logger.service';
import { ContextManager } from './langchain/context.manager';
import { ChainFactory } from './langchain/chain.factory';
import { ContextRequestDto } from './dto/context-request.dto';
import type { ContextResponse } from './interfaces/context.interface';

@Injectable()
@LoggerContext('ContextLayerService')
export class ContextLayerService {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly contextManager: ContextManager,
    private readonly chainFactory: ChainFactory,
  ) {}

  async processContext(request: ContextRequestDto): Promise<ContextResponse> {
    this.logger.log(`Processing context request for session: ${request.sessionId}`);

    // Get combined context from Redis + Mongo + Pinecone
    const context = await this.contextManager.getContext(request.sessionId, request.query);

    // Build LangChain pipeline
    const chain = this.chainFactory.createChain({
      llmProvider: request.llmProvider || 'gemini',
      temperature: request.temperature || 0.7,
    });

    // Execute chain with context
    const response = await chain.invoke({
      input: request.query,
      context: context,
      sessionId: request.sessionId,
    });

    const responseText = response.text || response.content;

    // Save context for future reference
    await this.contextManager.saveContext(request.sessionId, request.query, responseText);

    return {
      response: responseText,
      context: context,
      sessionId: request.sessionId,
      timestamp: new Date().toISOString(),
    };
  }

  async clearContext(sessionId: string): Promise<void> {
    this.logger.log(`Clearing context for session: ${sessionId}`);
    await this.contextManager.clearContext(sessionId);
  }
}

