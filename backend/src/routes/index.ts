import { Router } from "express";
import { postChat } from "../controllers/chat.controller.js";
import {
  getConversation,
  getConversationLogs,
  getConversations,
} from "../controllers/conversation.controller.js";
import { asyncHandler } from "../utils/async-handler.js";

export const apiRouter = Router();

apiRouter.post("/chat", asyncHandler(postChat));
apiRouter.get("/conversations", asyncHandler(getConversations));
apiRouter.get("/conversation/:id/logs", asyncHandler(getConversationLogs));
apiRouter.get("/conversation/:id", asyncHandler(getConversation));
