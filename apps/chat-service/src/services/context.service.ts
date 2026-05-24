import type { Message } from "@llm-obs/database";
import { config } from "../config/env.js";

export type OpenAiChatMessage =
  | { role: "system"; content: string }
  | { role: "user"; content: string }
  | { role: "assistant"; content: string };

const DEFAULT_SYSTEM_PROMPT =
  "You are a helpful AI assistant. Respond clearly and concisely. Use markdown when it improves readability.";

function mapRoleToOpenAi(role: Message["role"]): OpenAiChatMessage["role"] {
  switch (role) {
    case "ASSISTANT":
      return "assistant";
    case "SYSTEM":
      return "system";
    default:
      return "user";
  }
}

export function buildOpenAiContext(
  messages: Pick<Message, "role" | "content">[],
  options?: {
    maxMessages?: number;
    systemPrompt?: string;
  },
): OpenAiChatMessage[] {
  const maxMessages = options?.maxMessages ?? config.maxContextMessages;
  const systemPrompt = options?.systemPrompt ?? DEFAULT_SYSTEM_PROMPT;

  const historical = messages.slice(-maxMessages);
  const hasSystemMessage = historical.some((m) => m.role === "SYSTEM");

  const context: OpenAiChatMessage[] = hasSystemMessage
    ? []
    : [{ role: "system", content: systemPrompt }];

  for (const message of historical) {
    context.push({
      role: mapRoleToOpenAi(message.role),
      content: message.content,
    });
  }

  return context;
}

export function deriveConversationTitle(firstUserMessage: string): string {
  const trimmed = firstUserMessage.trim();
  if (trimmed.length <= 60) return trimmed;
  return `${trimmed.slice(0, 57)}...`;
}
