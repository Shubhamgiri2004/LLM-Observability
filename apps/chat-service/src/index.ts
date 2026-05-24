import { createApp } from "./app.js";
import { config } from "./config/env.js";

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`[chat-service] Listening on http://localhost:${config.port}`);
});

async function shutdown(signal: string) {
  console.log(`[chat-service] Received ${signal}, shutting down...`);
  server.close(() => process.exit(0));
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
