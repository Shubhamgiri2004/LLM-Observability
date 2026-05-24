/**
 * Re-exports the shared Prisma singleton from @llm-obs/database.
 * Schema source of truth: backend/prisma/schema.prisma (mirrored in packages/database).
 */
export { prisma, PrismaClient } from "@llm-obs/database";
export type {
  Conversation,
  Message,
  InferenceLog,
  MessageRole,
  InferenceStatus,
} from "@llm-obs/database";
