import type { Request, Response } from "express";
import { chatRequestSchema } from "@llm-obs/shared-types";
import { resolveConversationId } from "../services/conversation.service.js";
import { streamChatResponse } from "../services/chat.service.js";
import {
  bindAbortOnClientClose,
  initSse,
  sendSseError,
  sendSseEvent,
} from "../utils/sse.js";

export async function postChat(req: Request, res: Response): Promise<void> {
  const body = chatRequestSchema.parse(req.body);
  const abortController = new AbortController();

  bindAbortOnClientClose(req, res, abortController);
  initSse(res);

  try {
    const conversationId = await resolveConversationId(body.conversationId);

    sendSseEvent(res, "start", { conversationId });

    const result = await streamChatResponse({
      input: { ...body, conversationId },
      signal: abortController.signal,
      onToken: (token) => {
        sendSseEvent(res, "token", { token });
      },
    });

    sendSseEvent(res, "done", {
      conversationId: result.conversationId,
      content: result.content,
    });
    res.end();
  } catch (error) {
    if (res.writableEnded) return;

    const message =
      error instanceof Error ? error.message : "Stream failed";
    sendSseError(res, message);
  }
}
