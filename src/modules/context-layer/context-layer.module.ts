import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '../../config/config.module';
import { DatabaseModule } from '../../database/database.module';
import { CacheModule } from '../../cache/cache.module';
import { CONNECTION_DB } from '../../constants';

import { ContextLayerService } from './context-layer.service';
import { ContextManager } from './langchain/context.manager';
import { ChainFactory } from './langchain/chain.factory';
import { LlmProvider } from './langchain/llm.provider';
import { PromptTemplates } from './langchain/prompt.templates';
import { RedisMemory } from './langchain/memory/redis.memory';
import { MongoMemory } from './langchain/memory/mongo.memory';
import { VectorMemory } from './langchain/memory/vector.memory';
import { Conversation, ConversationSchema } from './schemas/conversation.schema';

@Module({
  imports: [
    ConfigModule.register(),
    DatabaseModule,
    CacheModule,
    MongooseModule.forFeature(
      [{ name: 'Conversation', schema: ConversationSchema }],
      CONNECTION_DB.PRIMARY,
    ),
  ],
  providers: [
    ContextLayerService,
    ContextManager,
    ChainFactory,
    LlmProvider,
    PromptTemplates,
    RedisMemory,
    MongoMemory,
    VectorMemory,
  ],
  exports: [ContextLayerService],
})
export class ContextLayerModule {}

