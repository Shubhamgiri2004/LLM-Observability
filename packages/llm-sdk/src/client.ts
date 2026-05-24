import OpenAI from "openai";
import type { InferenceLogIngestPayload } from "@llm-obs/shared-types";
import { shipLogAsync, truncatePreview } from "./logging.js";
import type {
  ChatCompletionOptions,
  ChatCompletionResult,
  ObservedOpenAIConfig,
  StreamChatOptions,
} from "./types.js";

export class ObservedOpenAI {
  private readonly client: OpenAI;
  private readonly defaultModel: string;
  private readonly provider: string;
  private readonly previewMaxLength: number;
  private readonly logShipper: ObservedOpenAIConfig["logShipper"];

  constructor(config: ObservedOpenAIConfig) {
    this.client = new OpenAI({ apiKey: config.apiKey });
    this.defaultModel = config.defaultModel ?? "gpt-4o-mini";
    this.provider = config.provider ?? "openai";
    this.previewMaxLength = config.previewMaxLength ?? 500;
    this.logShipper = config.logShipper;
  }

  async chatCompletion(
    options: ChatCompletionOptions,
  ): Promise<ChatCompletionResult> {
    const model = options.model ?? this.defaultModel;
    const startedAt = new Date();
    const inputPreview = truncatePreview(
      JSON.stringify(options.messages),
      this.previewMaxLength,
    );

    try {
      const response = await this.client.chat.completions.create({
        model,
        messages: options.messages,
        temperature: options.temperature,
        max_tokens: options.maxTokens,
      });

      const content = response.choices[0]?.message?.content ?? "";
      const completedAt = new Date();

      this.emitLog({
        conversationId: options.conversationId ?? null,
        provider: this.provider,
        model,
        status: "SUCCESS",
        latencyMs: completedAt.getTime() - startedAt.getTime(),
        promptTokens: response.usage?.prompt_tokens ?? null,
        completionTokens: response.usage?.completion_tokens ?? null,
        totalTokens: response.usage?.total_tokens ?? null,
        inputPreview,
        outputPreview: truncatePreview(content, this.previewMaxLength),
        errorMessage: null,
        startedAt,
        completedAt,
      });

      return {
        content,
        model,
        usage: response.usage
          ? {
              promptTokens: response.usage.prompt_tokens,
              completionTokens: response.usage.completion_tokens,
              totalTokens: response.usage.total_tokens,
            }
          : undefined,
      };
    } catch (error: unknown) {
      const completedAt = new Date();
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";

      this.emitLog({
        conversationId: options.conversationId ?? null,
        provider: this.provider,
        model,
        status: "ERROR",
        latencyMs: completedAt.getTime() - startedAt.getTime(),
        promptTokens: null,
        completionTokens: null,
        totalTokens: null,
        inputPreview,
        outputPreview: null,
        errorMessage,
        startedAt,
        completedAt,
      });

      throw error;
    }
  }

  async streamChatCompletion(options: StreamChatOptions): Promise<string> {
    const model = options.model ?? this.defaultModel;
    const startedAt = new Date();
    const inputPreview = truncatePreview(
      JSON.stringify(options.messages),
      this.previewMaxLength,
    );

    let fullContent = "";
    let promptTokens: number | null = null;
    let completionTokens: number | null = null;
    let totalTokens: number | null = null;

    try {
      const stream = await this.client.chat.completions.create(
        {
          model,
          messages: options.messages,
          temperature: options.temperature,
          max_tokens: options.maxTokens,
          stream: true,
          stream_options: { include_usage: true },
        },
        { signal: options.signal },
      );

      for await (const chunk of stream) {
        if (options.signal?.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }

        const delta = chunk.choices[0]?.delta?.content;
        if (delta) {
          fullContent += delta;
          options.onToken(delta);
        }

        if (chunk.usage) {
          promptTokens = chunk.usage.prompt_tokens;
          completionTokens = chunk.usage.completion_tokens;
          totalTokens = chunk.usage.total_tokens;
        }
      }

      const completedAt = new Date();
      this.emitLog({
        conversationId: options.conversationId ?? null,
        provider: this.provider,
        model,
        status: "SUCCESS",
        latencyMs: completedAt.getTime() - startedAt.getTime(),
        promptTokens,
        completionTokens,
        totalTokens,
        inputPreview,
        outputPreview: truncatePreview(fullContent, this.previewMaxLength),
        errorMessage: null,
        startedAt,
        completedAt,
      });

      return fullContent;
    } catch (error: unknown) {
      const completedAt = new Date();
      const isAbort =
        error instanceof DOMException && error.name === "AbortError";

      this.emitLog({
        conversationId: options.conversationId ?? null,
        provider: this.provider,
        model,
        status: isAbort ? "CANCELLED" : "ERROR",
        latencyMs: completedAt.getTime() - startedAt.getTime(),
        promptTokens,
        completionTokens,
        totalTokens,
        inputPreview,
        outputPreview: fullContent
          ? truncatePreview(fullContent, this.previewMaxLength)
          : null,
        errorMessage: isAbort
          ? "Generation cancelled by user"
          : error instanceof Error
            ? error.message
            : "Unknown error",
        startedAt,
        completedAt,
      });

      throw error;
    }
  }

  private emitLog(payload: InferenceLogIngestPayload): void {
    shipLogAsync(this.logShipper, payload);
  }
}
