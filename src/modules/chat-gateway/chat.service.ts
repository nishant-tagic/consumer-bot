import { Injectable } from '@nestjs/common';
import { LoggerContext } from '../../logger/logger.decorator';
import { AppLoggerService } from '../../logger/logger.service';
import { ContextLayerService } from '../context-layer/context-layer.service';
import { ContextRequestDto } from '../context-layer/dto/context-request.dto';

export interface ChatMessage {
  sessionId: string;
  message: string;
  channel: 'websocket' | 'whatsapp' | 'voice' | 'app';
  clientId?: string;
  metadata?: Record<string, unknown>;
}

export interface ChatResponse {
  response: string;
  sessionId: string;
  timestamp: string;
  channel: string;
}

@Injectable()
@LoggerContext('ChatService')
export class ChatService {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly contextLayerService: ContextLayerService,
  ) {}

  async processMessage(chatMessage: ChatMessage): Promise<ChatResponse> {
    this.logger.log(`Processing ${chatMessage.channel} message for session: ${chatMessage.sessionId}`);

    // Convert to context layer request
    const contextRequest: ContextRequestDto = {
      sessionId: chatMessage.sessionId,
      query: chatMessage.message,
      llmProvider: 'gemini', // Can be made configurable
      temperature: 0.7,
    };

    // Process through context layer
    const contextResponse = await this.contextLayerService.processContext(contextRequest);

    // Context is automatically saved by context layer service
    // No need to manually save here

    return {
      response: contextResponse.response,
      sessionId: chatMessage.sessionId,
      timestamp: contextResponse.timestamp,
      channel: chatMessage.channel,
    };
  }

  async handleWhatsAppWebhook(payload: unknown): Promise<ChatResponse> {
    this.logger.log('Processing WhatsApp webhook');
    
    // TODO: Parse WhatsApp webhook payload
    // Extract sessionId, message, etc.
    const sessionId = 'whatsapp-session-123'; // Placeholder
    const message = 'WhatsApp message'; // Placeholder

    return this.processMessage({
      sessionId,
      message,
      channel: 'whatsapp',
    });
  }

  async handleVoiceInput(audioData: Buffer, sessionId: string): Promise<ChatResponse> {
    this.logger.log(`Processing voice input for session: ${sessionId}`);
    
    // TODO: Implement speech-to-text
    // const transcript = await speechToText(audioData);
    
    const transcript = 'Voice transcript placeholder'; // Placeholder

    return this.processMessage({
      sessionId,
      message: transcript,
      channel: 'voice',
    });
  }
}

