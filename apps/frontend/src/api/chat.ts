import { apiConfig } from "../lib/config";

export interface StreamHandlers {
  onStart?: (conversationId: string) => void;
  onToken: (token: string) => void;
  onDone: (content: string, conversationId: string) => void;
  onError: (error: string) => void;
}

function parseSseBlock(block: string): { event: string; data: string } {
  const lines = block.split("\n");
  let event = "message";
  let data = "";

  for (const line of lines) {
    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      data += line.slice(5).trim();
    }
  }

  return { event, data };
}

export async function streamChat(
  params: {
    message: string;
    conversationId?: string;
    model?: string;
  },
  handlers: StreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(`${apiConfig.chatApiUrl}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: params.message,
      conversationId: params.conversationId,
      model: params.model,
    }),
    signal,
  });

  if (!response.ok || !response.body) {
    const body = await response.json().catch(() => ({}));
    const message =
      typeof body === "object" && body && "error" in body
        ? String((body as { error: string }).error)
        : `Stream failed (${response.status})`;
    throw new Error(message);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let conversationId = params.conversationId ?? "";

  const dispatch = (block: string) => {
    const { event, data } = parseSseBlock(block);
    if (!data) return;

    const parsed = JSON.parse(data) as Record<string, unknown>;

    if (event === "start" && typeof parsed.conversationId === "string") {
      conversationId = parsed.conversationId;
      handlers.onStart?.(conversationId);
    } else if (event === "token" && typeof parsed.token === "string") {
      handlers.onToken(parsed.token);
    } else if (event === "done" && typeof parsed.content === "string") {
      const id =
        typeof parsed.conversationId === "string"
          ? parsed.conversationId
          : conversationId;
      handlers.onDone(parsed.content, id);
    } else if (event === "error" && typeof parsed.error === "string") {
      handlers.onError(parsed.error);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";

    for (const part of parts) {
      if (part.trim()) dispatch(part);
    }
  }

  if (buffer.trim()) {
    dispatch(buffer);
  }
}
