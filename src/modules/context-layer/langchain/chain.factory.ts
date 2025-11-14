import { Injectable } from '@nestjs/common';
import { LoggerContext } from '../../../logger/logger.decorator';
import { AppLoggerService } from '../../../logger/logger.service';
import { LlmProvider } from './llm.provider';
import { PromptTemplates } from './prompt.templates';

export interface ChainConfig {
  llmProvider: 'gemini' | 'openai';
  temperature?: number;
  maxTokens?: number;
}

@Injectable()
@LoggerContext('ChainFactory')
export class ChainFactory {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly llmProvider: LlmProvider,
    private readonly promptTemplates: PromptTemplates,
  ) {}

  createChain(config: ChainConfig) {
    this.logger.log(`Creating LangChain pipeline with provider: ${config.llmProvider}`);

    // Get LLM instance
    const llm = this.llmProvider.getLlm(config.llmProvider, {
      temperature: config.temperature || 0.7,
      maxTokens: config.maxTokens || 1000,
    });

    // Get prompt template
    const prompt = this.promptTemplates.getContextPrompt();

    // Build chain: prompt -> llm -> output parser
    // This is a simplified version - in production you'd use LangChain's chain composition
    return {
      invoke: async (input: { input: string; context: unknown; sessionId: string }) => {
        const formattedPrompt = await prompt.format({
          context: JSON.stringify(input.context),
          userInput: input.input,
        });

        const response = await llm.invoke(formattedPrompt);
        
        return {
          text: typeof response === 'string' ? response : response.content,
          content: typeof response === 'string' ? response : response.content,
        };
      },
    };
  }
}

