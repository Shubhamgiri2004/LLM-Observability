const chatBase =
  import.meta.env.VITE_CHAT_API_URL?.replace(/\/$/, "") ??
  "http://localhost:3001";

const ingestionBase =
  import.meta.env.VITE_INGESTION_API_URL?.replace(/\/$/, "") ??
  "http://localhost:3002";

export const apiConfig = {
  chatApiUrl: chatBase,
  ingestionApiUrl: `${ingestionBase}/api/v1`,
  ingestionApiKey: import.meta.env.VITE_INGESTION_API_KEY ?? "",
} as const;
