import { apiConfig } from "../lib/config";
import { ApiError } from "./client";
import type { InferenceLog } from "../types/inference-log";

export async function fetchInferenceLogs(params?: {
  conversationId?: string;
  limit?: number;
}): Promise<{ items: InferenceLog[]; total: number }> {
  const search = new URLSearchParams();
  if (params?.conversationId) {
    search.set("conversationId", params.conversationId);
  }
  if (params?.limit) {
    search.set("limit", String(params.limit));
  }

  const query = search.toString();
  const url = `${apiConfig.ingestionApiUrl}/logs${query ? `?${query}` : ""}`;

  const response = await fetch(url, {
    headers: { "x-api-key": apiConfig.ingestionApiKey },
  });

  if (!response.ok) {
    throw new ApiError(
      `Failed to load inference logs (${response.status})`,
      response.status,
    );
  }

  return response.json() as Promise<{ items: InferenceLog[]; total: number }>;
}
