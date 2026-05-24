import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import { config } from "../config/env.js";
import { logger } from "./logger.js";

export async function shipToIngestionApi(
  payload: InferenceLogIngestPayload,
): Promise<void> {
  if (!config.enableRemoteIngestion) return;

  const url = `${config.ingestionApiUrl}/api/v1/logs`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.ingestionApiKey!,
    },
    body: JSON.stringify({
      ...payload,
      startedAt: payload.startedAt.toISOString(),
      completedAt: payload.completedAt.toISOString(),
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Ingestion API ${response.status}: ${body.slice(0, 200)}`,
    );
  }
}

export function shipToIngestionApiAsync(
  payload: InferenceLogIngestPayload,
): void {
  void shipToIngestionApi(payload).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    logger.warn("Remote ingestion failed", { error: message });
  });
}
