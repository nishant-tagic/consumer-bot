import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { LoggerContext } from '../../../../logger/logger.decorator';
import { AppLoggerService } from '../../../../logger/logger.service';
import { CONNECTION_DB } from '../../../../constants';
import type { ConversationDocument } from '../../schemas/conversation.schema';

@Injectable()
@LoggerContext('MongoMemory')
export class MongoMemory {
  constructor(
    @InjectModel('Conversation', CONNECTION_DB.PRIMARY)
    private readonly conversationModel: Model<ConversationDocument>,
    private readonly logger: AppLoggerService,
  ) {}

  async getHistory(sessionId: string, limit: number = 10): Promise<string[]> {
    const messages = await this.conversationModel
      .find({ sessionId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();

    return messages.reverse().map((msg) => `${msg.role}: ${msg.content}`);
  }

  async getMetadata(sessionId: string): Promise<Record<string, unknown> | null> {
    const latest = await this.conversationModel
      .findOne({ sessionId })
      .sort({ createdAt: -1 })
      .exec();

    return latest?.metadata || null;
  }

  async saveMessage(
    sessionId: string,
    message: string,
    response: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    const userMsg = new this.conversationModel({
      sessionId,
      role: 'user',
      content: message,
      metadata,
    });

    const assistantMsg = new this.conversationModel({
      sessionId,
      role: 'assistant',
      content: response,
      metadata,
    });

    await Promise.all([userMsg.save(), assistantMsg.save()]);
    this.logger.log(`Saved messages to MongoDB for session: ${sessionId}`);
  }

  async clear(sessionId: string): Promise<void> {
    await this.conversationModel.deleteMany({ sessionId }).exec();
    this.logger.log(`Cleared MongoDB memory for session: ${sessionId}`);
  }
}

