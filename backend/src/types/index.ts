import type { Message, Conversation, InferenceLog } from "@llm-obs/database";

export type { Message, Conversation, InferenceLog };

export interface StreamChatResult {
  conversationId: string;
  content: string;
}

export interface ChatStreamCallbacks {
  onToken: (token: string) => void;
}
