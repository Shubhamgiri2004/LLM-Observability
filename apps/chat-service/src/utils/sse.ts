import type { Request, Response } from "express";

export function initSse(res: Response): void {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();
}

export function sendSseEvent(
  res: Response,
  event: string,
  data: unknown,
): void {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export function sendSseError(res: Response, message: string): void {
  sendSseEvent(res, "error", { error: message });
  res.end();
}

export function bindAbortOnClientClose(
  req: Request,
  res: Response,
  controller: AbortController,
): void {
  req.on("close", () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  });
}
