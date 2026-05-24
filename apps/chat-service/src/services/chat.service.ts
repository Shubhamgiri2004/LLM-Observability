import type { ChatRequestInput } from "@llm-obs/shared-types";
import { observedLlm } from "../lib/llm.js";
import {
  buildOpenAiContext,
  deriveConversationTitle,
} from "./context.service.js";
import {
  addMessage,
  getConversationById,
  listConversations,
  requireConversation,
  updateConversationTitle,
} from "./conversation.service.js";

export interface StreamChatParams {
  input: ChatRequestInput;
  signal?: AbortSignal;
  onToken: (token: string) => void;
}

export interface StreamChatResult {
  conversationId: string;
  content: string;
}

export async function streamChatResponse(
  params: StreamChatParams,
): Promise<StreamChatResult> {
  if (!params.input.conversationId) {
    throw new Error("conversationId is required for streaming");
  }

  const conversationId = params.input.conversationId;
  const conversationBeforeMessage = await requireConversation(conversationId);

  await addMessage({
    conversationId,
    role: "USER",
    content: params.input.message,
  });

  const history = [
    ...conversationBeforeMessage.messages,
    { role: "USER" as const, content: params.input.message },
  ];

  const messages = buildOpenAiContext(history);

  const assistantContent = await observedLlm.streamChatCompletion({
    conversationId,
    model: params.input.model,
    messages,
    signal: params.signal,
    onToken: params.onToken,
  });

  await addMessage({
    conversationId,
    role: "ASSISTANT",
    content: assistantContent,
  });

  const shouldAutoTitle =
    conversationBeforeMessage.messages.length === 0 &&
    (!conversationBeforeMessage.title ||
      conversationBeforeMessage.title === "New conversation");

  if (shouldAutoTitle) {
    await updateConversationTitle(
      conversationId,
      deriveConversationTitle(params.input.message),
    );
  }

  return {
    conversationId,
    content: assistantContent,
  };
}

export async function getConversationDetail(conversationId: string) {
  return getConversationById(conversationId);
}

export async function listAllConversations() {
  return listConversations();
}
