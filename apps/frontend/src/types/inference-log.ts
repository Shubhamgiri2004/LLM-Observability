export type InferenceStatus = "SUCCESS" | "ERROR" | "CANCELLED";

export interface InferenceLog {
  id: string;
  conversationId: string | null;
  provider: string;
  model: string;
  status: InferenceStatus;
  latencyMs: number;
  promptTokens: number | null;
  completionTokens: number | null;
  totalTokens: number | null;
  inputPreview: string | null;
  outputPreview: string | null;
  errorMessage: string | null;
  startedAt: string;
  completedAt: string;
  createdAt: string;
}
