import type { Message } from "../types/chat";
import type { InferenceLog } from "../types/inference-log";

/**
 * Pairs assistant messages with inference logs by chronological order.
 * Logs are sorted oldest-first; assistant messages likewise.
 */
export function buildMessageLogMap(
  messages: Message[],
  logs: InferenceLog[],
): Map<string, InferenceLog> {
  const assistantMessages = messages
    .filter((m) => m.role === "ASSISTANT")
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
    );

  const orderedLogs = [...logs].sort(
    (a, b) =>
      new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime(),
  );

  const map = new Map<string, InferenceLog>();

  assistantMessages.forEach((message, index) => {
    const log = orderedLogs[index];
    if (log) {
      map.set(message.id, log);
    }
  });

  return map;
}

export function findLogForMessage(
  message: Message,
  messages: Message[],
  logs: InferenceLog[],
): InferenceLog | null {
  if (message.role !== "ASSISTANT") return null;
  const map = buildMessageLogMap(messages, logs);
  return map.get(message.id) ?? null;
}

export function findMessageIdForLog(
  logId: string,
  messages: Message[],
  logs: InferenceLog[],
): string | null {
  const map = buildMessageLogMap(messages, logs);
  for (const [messageId, log] of map) {
    if (log.id === logId) return messageId;
  }
  return null;
}
