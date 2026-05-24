import type { Message } from "../lib/prisma.js";
import { config } from "../config/env.js";

export type OpenAiChatMessage =
  | { role: "system"; content: string }
  | { role: "user"; content: string }
  | { role: "assistant"; content: string };

const DEFAULT_SYSTEM_PROMPT =
  "You are a helpful AI assistant. Respond clearly and use markdown when helpful.";

function mapRole(role: Message["role"]): OpenAiChatMessage["role"] {
  if (role === "ASSISTANT") return "assistant";
  if (role === "SYSTEM") return "system";
  return "user";
}

export function buildMessageContext(
  messages: Pick<Message, "role" | "content">[],
): OpenAiChatMessage[] {
  const windowed = messages.slice(-config.maxContextMessages);
  const hasSystem = windowed.some((m) => m.role === "SYSTEM");

  const context: OpenAiChatMessage[] = hasSystem
    ? []
    : [{ role: "system", content: DEFAULT_SYSTEM_PROMPT }];

  for (const message of windowed) {
    context.push({
      role: mapRole(message.role),
      content: message.content,
    });
  }

  return context;
}

export function deriveTitleFromMessage(text: string): string {
  const trimmed = text.trim();
  return trimmed.length <= 60 ? trimmed : `${trimmed.slice(0, 57)}...`;
}
