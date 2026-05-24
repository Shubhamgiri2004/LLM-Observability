import { useMemo } from "react";
import { buildMessageLogMap } from "../lib/match-log-to-message";
import { useObservabilityStore } from "../store/observability-store";
import type { Message } from "../types/chat";
import type { InferenceLog } from "../types/inference-log";

export function useSelectedInferenceLog(
  messages: Message[],
  logs: InferenceLog[],
) {
  const selectedMessageId = useObservabilityStore((s) => s.selectedMessageId);

  const logByMessageId = useMemo(
    () => buildMessageLogMap(messages, logs),
    [messages, logs],
  );

  const selectedLog = selectedMessageId
    ? (logByMessageId.get(selectedMessageId) ?? null)
    : null;

  const selectedMessage = selectedMessageId
    ? (messages.find((m) => m.id === selectedMessageId) ?? null)
    : null;

  return {
    selectedMessageId,
    selectedMessage,
    selectedLog,
    logByMessageId,
  };
}
