export interface ContextResponse {
  response: string;
  context: {
    conversationHistory: string[];
    vectorContext: string[];
    metadata: Record<string, unknown>;
  };
  sessionId: string;
  timestamp: string;
}

export interface ConversationContext {
  sessionId: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
  }>;
  metadata?: Record<string, unknown>;
}

export interface VectorSearchResult {
  text: string;
  score: number;
  metadata?: Record<string, unknown>;
}

