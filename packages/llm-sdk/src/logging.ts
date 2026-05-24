import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import type { LogShipper } from "./types.js";

const DEFAULT_PREVIEW_LENGTH = 500;

export function truncatePreview(
  value: string,
  maxLength = DEFAULT_PREVIEW_LENGTH,
): string {
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength)}…`;
}

export function shipLogAsync(
  shipper: LogShipper,
  payload: InferenceLogIngestPayload,
): void {
  void shipper(payload).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[llm-sdk] Failed to ship inference log:", message);
  });
}
