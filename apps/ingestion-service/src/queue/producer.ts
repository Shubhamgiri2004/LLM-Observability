import { Queue } from "bullmq";
import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import { config } from "../config.js";
import { INFERENCE_LOG_QUEUE_NAME } from "./constants.js";
import { getRedisConnection } from "./connection.js";

let queue: Queue<InferenceLogIngestPayload> | null = null;

export function getInferenceLogQueue(): Queue<InferenceLogIngestPayload> {
  if (!queue) {
    queue = new Queue<InferenceLogIngestPayload>(INFERENCE_LOG_QUEUE_NAME, {
      connection: getRedisConnection(),
      defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 1000 },
        removeOnComplete: 1000,
        removeOnFail: 5000,
      },
    });
  }
  return queue;
}

export async function enqueueInferenceLog(
  payload: InferenceLogIngestPayload,
): Promise<{ jobId: string }> {
  if (!config.useQueue) {
    const { persistInferenceLog } = await import("../services/inference-log.service.js");
    const record = await persistInferenceLog(payload);
    return { jobId: record.id };
  }

  const job = await getInferenceLogQueue().add("ingest", payload);
  return { jobId: job.id ?? "unknown" };
}
