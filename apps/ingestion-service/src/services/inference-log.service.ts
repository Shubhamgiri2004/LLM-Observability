import { prisma } from "@llm-obs/database";
import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";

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

export async function listInferenceLogs(params: {
  conversationId?: string;
  limit?: number;
  offset?: number;
}) {
  const limit = params.limit ?? 50;
  const offset = params.offset ?? 0;

  const [items, total] = await Promise.all([
    prisma.inferenceLog.findMany({
      where: params.conversationId
        ? { conversationId: params.conversationId }
        : undefined,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.inferenceLog.count({
      where: params.conversationId
        ? { conversationId: params.conversationId }
        : undefined,
    }),
  ]);

  return { items, total, limit, offset };
}
