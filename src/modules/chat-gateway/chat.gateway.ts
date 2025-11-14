import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { LoggerContext } from '../../logger/logger.decorator';
import { AppLoggerService } from '../../logger/logger.service';
import { ChatService, type ChatMessage } from './chat.service';
import type { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/chat',
})
@LoggerContext('ChatGateway')
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly logger: AppLoggerService,
    private readonly chatService: ChatService,
  ) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    client.emit('connected', { message: 'Connected to chat gateway' });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('message')
  async handleMessage(
    client: Socket,
    payload: { sessionId: string; message: string; channel?: ChatMessage['channel'] },
  ) {
    this.logger.log(`Received message from ${client.id}: ${payload.message}`);

    try {
      const channel: ChatMessage['channel'] = payload.channel ?? 'websocket';

      const response = await this.chatService.processMessage({
        sessionId: payload.sessionId,
        message: payload.message,
        channel,
        clientId: client.id,
      });

      // Send response back to client
      client.emit('response', {
        sessionId: payload.sessionId,
        response: response.response,
        timestamp: response.timestamp,
      });

      // Broadcast to room if needed
      if (payload.sessionId) {
        client.to(payload.sessionId).emit('message', {
          sessionId: payload.sessionId,
          message: payload.message,
        });
      }
    } catch (error) {
      this.logger.error(`Error processing message: ${error instanceof Error ? error.message : String(error)}`);
      client.emit('error', {
        message: 'Failed to process message',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(client: Socket, room: string) {
    client.join(room);
    this.logger.log(`Client ${client.id} joined room: ${room}`);
    client.emit('joined', { room });
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(client: Socket, room: string) {
    client.leave(room);
    this.logger.log(`Client ${client.id} left room: ${room}`);
    client.emit('left', { room });
  }
}

