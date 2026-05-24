import type { ChatRequestInput } from "@llm-obs/shared-types";
import { llmClient } from "../lib/llm.js";
import { logger } from "../lib/logger.js";
import {
  addMessage,
  requireConversation,
  updateConversationTitle,
} from "./conversation.service.js";
import {
  buildMessageContext,
  deriveTitleFromMessage,
} from "./context.service.js";
import type { ChatStreamCallbacks, StreamChatResult } from "../types/index.js";

export interface RunChatParams {
  input: ChatRequestInput & { conversationId: string };
  signal?: AbortSignal;
  callbacks: ChatStreamCallbacks;
}

/**
 * Full chat pipeline:
 * 1. Load conversation history
 * 2. Persist user message
 * 3. Build context window
 * 4. Call SDK (OpenAI + inference tracking)
 * 5. Persist assistant message
 * 6. Auto-title new conversations
 */
export async function runChatStream(
  params: RunChatParams,
): Promise<StreamChatResult> {
  const { conversationId } = params.input;
  const conversation = await requireConversation(conversationId);

  logger.info("Chat request", {
    conversationId,
    messageLength: params.input.message.length,
  });

  await addMessage({
    conversationId,
    role: "USER",
    content: params.input.message,
  });

  const history = [
    ...conversation.messages,
    { role: "USER" as const, content: params.input.message },
  ];

  const openAiMessages = buildMessageContext(history);

  const assistantContent = await llmClient.streamChatCompletion({
    conversationId,
    model: params.input.model,
    messages: openAiMessages,
    signal: params.signal,
    onToken: params.callbacks.onToken,
  });

  await addMessage({
    conversationId,
    role: "ASSISTANT",
    content: assistantContent,
  });

  const isFirstExchange = conversation.messages.length === 0;
  const needsTitle =
    isFirstExchange &&
    (!conversation.title || conversation.title === "New conversation");

  if (needsTitle) {
    await updateConversationTitle(
      conversationId,
      deriveTitleFromMessage(params.input.message),
    );
  }

  logger.info("Chat completed", {
    conversationId,
    responseLength: assistantContent.length,
  });

  return { conversationId, content: assistantContent };
}

export { listConversations, getConversationById } from "./conversation.service.js";
