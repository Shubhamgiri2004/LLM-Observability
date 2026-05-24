import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import { prisma } from "../lib/prisma.js";

export async function persistInferenceLog(payload: InferenceLogIngestPayload) {
  return prisma.inferenceLog.create({
    data: {
      conversationId: payload.conversationId ?? undefined,
      provider: payload.provider,
      model: payload.model,
      status: payload.status,
      latencyMs: payload.latencyMs,
      promptTokens: payload.promptTokens ?? undefined,
      completionTokens: payload.completionTokens ?? undefined,
      totalTokens: payload.totalTokens ?? undefined,
      inputPreview: payload.inputPreview ?? undefined,
      outputPreview: payload.outputPreview ?? undefined,
      errorMessage: payload.errorMessage ?? undefined,
      startedAt: payload.startedAt,
      completedAt: payload.completedAt,
    },
  });
}

export async function listInferenceLogsForConversation(conversationId: string) {
  return prisma.inferenceLog.findMany({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}
