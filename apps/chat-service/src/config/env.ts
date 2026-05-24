import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";
import { z } from "zod";

loadEnv({ path: resolve(process.cwd(), "../../.env") });
loadEnv();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  CHAT_SERVICE_PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_DEFAULT_MODEL: z.string().min(1).default("gpt-4o-mini"),
  INGESTION_API_URL: z.string().url(),
  INGESTION_API_KEY: z.string().min(1),
  CHAT_MAX_CONTEXT_MESSAGES: z.coerce.number().int().positive().default(50),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "[chat-service] Invalid environment configuration:",
    parsed.error.flatten().fieldErrors,
  );
  throw new Error("Invalid environment configuration");
}

export const env = parsed.data;

export const config = {
  nodeEnv: env.NODE_ENV,
  port: env.CHAT_SERVICE_PORT,
  databaseUrl: env.DATABASE_URL,
  openAiApiKey: env.OPENAI_API_KEY,
  openAiDefaultModel: env.OPENAI_DEFAULT_MODEL,
  ingestionApiUrl: env.INGESTION_API_URL,
  ingestionApiKey: env.INGESTION_API_KEY,
  maxContextMessages: env.CHAT_MAX_CONTEXT_MESSAGES,
} as const;
