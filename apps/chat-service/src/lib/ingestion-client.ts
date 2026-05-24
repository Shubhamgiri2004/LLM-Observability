import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import { config } from "../config/env.js";

export async function shipInferenceLog(
  payload: InferenceLogIngestPayload,
): Promise<void> {
  const response = await fetch(
    `${config.ingestionApiUrl}/api/v1/logs`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.ingestionApiKey,
      },
      body: JSON.stringify({
        ...payload,
        startedAt: payload.startedAt.toISOString(),
        completedAt: payload.completedAt.toISOString(),
      }),
    },
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `Ingestion API error ${response.status}: ${body.slice(0, 200)}`,
    );
  }
}
