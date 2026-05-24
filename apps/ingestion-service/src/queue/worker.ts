import { Worker } from "bullmq";
import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import { persistInferenceLog } from "../services/inference-log.service.js";
import { INFERENCE_LOG_QUEUE_NAME } from "./constants.js";
import { getRedisConnection } from "./connection.js";

export function startInferenceLogWorker(): Worker<InferenceLogIngestPayload> {
  const worker = new Worker<InferenceLogIngestPayload>(
    INFERENCE_LOG_QUEUE_NAME,
    async (job) => {
      await persistInferenceLog(job.data);
    },
    {
      connection: getRedisConnection(),
      concurrency: 10,
    },
  );

  worker.on("failed", (job, error) => {
    console.error(
      `[ingestion-worker] Job ${job?.id ?? "unknown"} failed:`,
      error.message,
    );
  });

  return worker;
}
