import { z } from "zod";

export const chatRequestSchema = z.object({
  conversationId: z.string().cuid().optional(),
  message: z.string().min(1).max(32000),
  model: z.string().min(1).max(128).optional(),
});

export const conversationIdParamSchema = z.object({
  id: z.string().cuid(),
});

/** @deprecated Use chatRequestSchema.message */
export const sendMessageSchema = z.object({
  content: z.string().min(1).max(32000),
  model: z.string().min(1).max(128).optional(),
});

/** @deprecated Conversations are created via POST /chat */
export const createConversationSchema = z.object({
  title: z.string().min(1).max(200).optional(),
});

export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type CreateConversationInput = z.infer<typeof createConversationSchema>;
