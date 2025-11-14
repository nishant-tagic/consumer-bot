import { Injectable } from '@nestjs/common';
import { LoggerContext } from '../../../logger/logger.decorator';
import { AppLoggerService } from '../../../logger/logger.service';

@Injectable()
@LoggerContext('PromptTemplates')
export class PromptTemplates {
  constructor(private readonly logger: AppLoggerService) {}

  getContextPrompt() {
    return {
      format: async (variables: { context: string; userInput: string }) => {
        const template = `
You are a helpful AI assistant. Use the following context to answer the user's question.

Context:
${variables.context}

User Question: ${variables.userInput}

Provide a helpful, accurate response based on the context above. If the context doesn't contain relevant information, say so politely.
        `.trim();

        return template;
      },
    };
  }

  getSystemPrompt(): string {
    return `You are a professional AI assistant. Be concise, accurate, and helpful.`;
  }

  getConversationPrompt(history: string[]): string {
    const historyText = history.join('\n');
    return `
Previous conversation:
${historyText}

Continue the conversation naturally.
    `.trim();
  }
}

