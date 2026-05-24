import type { Request, Response } from "express";
import { conversationIdParamSchema } from "@llm-obs/shared-types";
import { NotFoundError } from "../errors/app-error.js";
import {
  getConversationById,
  listConversations,
} from "../services/conversation.service.js";
import { listInferenceLogsForConversation } from "../services/inference-log.service.js";

/** GET /conversations */
export async function getConversations(
  _req: Request,
  res: Response,
): Promise<void> {
  const conversations = await listConversations();
  res.json({ conversations });
}

/** GET /conversation/:id */
export async function getConversation(
  req: Request,
  res: Response,
): Promise<void> {
  const { id } = conversationIdParamSchema.parse(req.params);
  const conversation = await getConversationById(id);

  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }

  res.json({ conversation });
}

/** GET /conversation/:id/logs */
export async function getConversationLogs(
  req: Request,
  res: Response,
): Promise<void> {
  const { id } = conversationIdParamSchema.parse(req.params);
  const conversation = await getConversationById(id);

  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }

  const logs = await listInferenceLogsForConversation(id);
  res.json({ logs, total: logs.length });
}
