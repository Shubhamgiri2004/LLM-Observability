import { apiConfig } from "../lib/config";
import { apiRequest } from "./client";
import type { ConversationDetail, ConversationSummary } from "../types/chat";
import type { InferenceLog } from "../types/inference-log";

export async function fetchConversations(): Promise<ConversationSummary[]> {
  const data = await apiRequest<{ conversations: ConversationSummary[] }>(
    `${apiConfig.chatApiUrl}/conversations`,
  );
  return data.conversations;
}

export async function fetchConversation(
  conversationId: string,
): Promise<ConversationDetail> {
  const data = await apiRequest<{ conversation: ConversationDetail }>(
    `${apiConfig.chatApiUrl}/conversation/${conversationId}`,
  );
  return data.conversation;
}

export async function fetchConversationLogs(
  conversationId: string,
): Promise<InferenceLog[]> {
  const data = await apiRequest<{ logs: InferenceLog[]; total: number }>(
    `${apiConfig.chatApiUrl}/conversation/${conversationId}/logs`,
  );
  return data.logs;
}
