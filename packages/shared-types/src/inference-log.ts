import { z } from "zod";

export const inferenceStatusSchema = z.enum(["SUCCESS", "ERROR", "CANCELLED"]);

export const inferenceLogIngestSchema = z.object({
  conversationId: z.string().cuid().optional().nullable(),
  provider: z.string().min(1).max(64),
  model: z.string().min(1).max(128),
  status: inferenceStatusSchema,
  latencyMs: z.number().int().nonnegative(),
  promptTokens: z.number().int().nonnegative().optional().nullable(),
  completionTokens: z.number().int().nonnegative().optional().nullable(),
  totalTokens: z.number().int().nonnegative().optional().nullable(),
  inputPreview: z.string().max(4000).optional().nullable(),
  outputPreview: z.string().max(4000).optional().nullable(),
  errorMessage: z.string().max(8000).optional().nullable(),
  startedAt: z.coerce.date(),
  completedAt: z.coerce.date(),
});

export type InferenceStatus = z.infer<typeof inferenceStatusSchema>;
export type InferenceLogIngestPayload = z.infer<typeof inferenceLogIngestSchema>;
