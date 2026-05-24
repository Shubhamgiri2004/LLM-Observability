import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import type OpenAI from "openai";

export type LogShipper = (payload: InferenceLogIngestPayload) => Promise<void>;

export interface ObservedOpenAIConfig {
  apiKey: string;
  defaultModel?: string;
  provider?: string;
  previewMaxLength?: number;
  logShipper: LogShipper;
}

export interface ChatCompletionOptions {
  conversationId?: string;
  model?: string;
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[];
  temperature?: number;
  maxTokens?: number;
}

export interface ChatCompletionResult {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface StreamChatOptions extends ChatCompletionOptions {
  signal?: AbortSignal;
  onToken: (token: string) => void;
}
