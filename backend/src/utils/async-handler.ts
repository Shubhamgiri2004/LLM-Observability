import type { RequestHandler } from "express";

type AsyncHandler = (
  ...args: Parameters<RequestHandler>
) => Promise<void>;

export function asyncHandler(fn: AsyncHandler): RequestHandler {
  return (req, res, next) => {
    void fn(req, res, next).catch(next);
  };
}
