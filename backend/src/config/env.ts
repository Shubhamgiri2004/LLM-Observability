import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";
import { z } from "zod";

loadEnv({ path: resolve(process.cwd(), "../.env") });
loadEnv();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  CHAT_SERVICE_PORT: z.coerce.number().int().positive().optional(),
  DATABASE_URL: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_DEFAULT_MODEL: z.string().min(1).default("gpt-4o-mini"),
  CHAT_MAX_CONTEXT_MESSAGES: z.coerce.number().int().positive().default(50),
  INGESTION_API_URL: z.string().url().optional(),
  INGESTION_API_KEY: z.string().min(1).optional(),
  ENABLE_REMOTE_INGESTION: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(
    "[backend] Invalid environment:",
    parsed.error.flatten().fieldErrors,
  );
  process.exit(1);
}

const env = parsed.data;

export const config = {
  nodeEnv: env.NODE_ENV,
  port: env.PORT ?? env.CHAT_SERVICE_PORT ?? 3001,
  databaseUrl: env.DATABASE_URL,
  openAiApiKey: env.OPENAI_API_KEY,
  openAiDefaultModel: env.OPENAI_DEFAULT_MODEL,
  maxContextMessages: env.CHAT_MAX_CONTEXT_MESSAGES,
  ingestionApiUrl: env.INGESTION_API_URL,
  ingestionApiKey: env.INGESTION_API_KEY,
  enableRemoteIngestion:
    env.ENABLE_REMOTE_INGESTION &&
    Boolean(env.INGESTION_API_URL && env.INGESTION_API_KEY),
  logLevel: env.LOG_LEVEL,
} as const;
