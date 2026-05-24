import type { Request, Response } from "express";
import { conversationIdParamSchema } from "@llm-obs/shared-types";
import { NotFoundError } from "../errors/app-error.js";
import {
  getConversationDetail,
  listAllConversations,
} from "../services/chat.service.js";

export async function getConversations(
  _req: Request,
  res: Response,
): Promise<void> {
  const conversations = await listAllConversations();
  res.json({ conversations });
}

export async function getConversationById(
  req: Request,
  res: Response,
): Promise<void> {
  const { id } = conversationIdParamSchema.parse(req.params);
  const conversation = await getConversationDetail(id);

  if (!conversation) {
    throw new NotFoundError("Conversation not found");
  }

  res.json({ conversation });
}
