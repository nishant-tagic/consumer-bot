import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { Document } from 'mongoose';

export type ConversationDocument = Conversation & Document;

@Schema({ timestamps: true })
export class Conversation {
  @Prop({ required: true, index: true })
  sessionId!: string;

  @Prop({ required: true, enum: ['user', 'assistant'] })
  role!: 'user' | 'assistant';

  @Prop({ required: true })
  content!: string;

  @Prop({ type: Object })
  metadata?: Record<string, unknown>;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);

// Create index for efficient queries
ConversationSchema.index({ sessionId: 1, createdAt: -1 });

