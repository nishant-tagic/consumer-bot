import { Body, Controller, Post, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LoggerContext } from '../../logger/logger.decorator';
import { ChatService, type ChatMessage } from './chat.service';

@ApiTags('chat-gateway')
@Controller({ path: 'chat', version: ['1'] })
@LoggerContext('ChatController')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('webhook/whatsapp')
  @ApiOperation({ summary: 'WhatsApp webhook endpoint' })
  @ApiResponse({ status: 200, description: 'Message processed successfully' })
  async handleWhatsAppWebhook(@Body() payload: unknown) {
    return this.chatService.handleWhatsAppWebhook(payload);
  }

  @Post('voice/:sessionId')
  @ApiOperation({ summary: 'Voice input endpoint' })
  @ApiResponse({ status: 200, description: 'Voice message processed' })
  async handleVoiceInput(@Param('sessionId') sessionId: string, @Body() audioData: Buffer) {
    return this.chatService.handleVoiceInput(audioData, sessionId);
  }

  @Post('message')
  @ApiOperation({ summary: 'Send a chat message' })
  @ApiResponse({ status: 200, description: 'Message processed' })
  async sendMessage(
    @Body() payload: { sessionId: string; message: string; channel?: ChatMessage['channel'] },
  ) {
    const channel: ChatMessage['channel'] = payload.channel ?? 'app';

    return this.chatService.processMessage({
      sessionId: payload.sessionId,
      message: payload.message,
      channel,
    });
  }

  @Get('health')
  @ApiOperation({ summary: 'Chat gateway health check' })
  health() {
    return { status: 'ok', service: 'chat-gateway' };
  }
}

