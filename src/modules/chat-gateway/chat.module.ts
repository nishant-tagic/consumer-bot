import { Module } from '@nestjs/common';
import { ContextLayerModule } from '../context-layer/context-layer.module';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';

@Module({
  imports: [ContextLayerModule],
  controllers: [ChatController],
  providers: [ChatGateway, ChatService],
  exports: [ChatService],
})
export class ChatGatewayModule {}

