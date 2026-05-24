import { createApp } from "./app.js";
import { config } from "./config.js";
import { startInferenceLogWorker } from "./queue/worker.js";

const app = createApp();

let worker: ReturnType<typeof startInferenceLogWorker> | undefined;

if (config.useQueue) {
  worker = startInferenceLogWorker();
  console.log("[ingestion-service] BullMQ worker started");
}

const server = app.listen(config.port, () => {
  console.log(
    `[ingestion-service] Listening on http://localhost:${config.port}`,
  );
});

async function shutdown(signal: string) {
  console.log(`[ingestion-service] Received ${signal}, shutting down...`);
  server.close();
  await worker?.close();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
