import { Router } from "express";
import { z } from "zod";
import { inferenceLogIngestSchema } from "@llm-obs/shared-types";
import { enqueueInferenceLog } from "../queue/producer.js";
import { listInferenceLogs } from "../services/inference-log.service.js";
import { ingestionApiKeyAuth } from "../middleware/auth.js";

export const logsRouter = Router();

logsRouter.use(ingestionApiKeyAuth);

logsRouter.post("/logs", async (req, res, next) => {
  try {
    const payload = inferenceLogIngestSchema.parse(req.body);
    const result = await enqueueInferenceLog(payload);
    res.status(202).json({
      accepted: true,
      jobId: result.jobId,
    });
  } catch (error) {
    next(error);
  }
});

const listQuerySchema = z.object({
  conversationId: z.string().cuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

logsRouter.get("/logs", async (req, res, next) => {
  try {
    const query = listQuerySchema.parse(req.query);
    const result = await listInferenceLogs(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});
