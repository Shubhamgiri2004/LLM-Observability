import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import type { LogShipper } from "@llm-obs/llm-sdk";
import { persistInferenceLog } from "../services/inference-log.service.js";
import { logger } from "./logger.js";
import { shipToIngestionApiAsync } from "./ingestion-client.js";

/**
 * Dual-write log shipper: PostgreSQL (primary) + optional ingestion-service (async).
 */
export function createLogShipper(): LogShipper {
  return async (payload: InferenceLogIngestPayload) => {
    await persistInferenceLog(payload);
    shipToIngestionApiAsync(payload);
    logger.debug("Inference log persisted", {
      conversationId: payload.conversationId,
      status: payload.status,
      latencyMs: payload.latencyMs,
    });
  };
}
