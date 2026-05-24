import { MessageBubble, StreamingBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { Skeleton } from "../ui/Skeleton";
import { useAutoScroll } from "../../hooks/use-auto-scroll";
import type { Message } from "../../types/chat";
import type { InferenceLog } from "../../types/inference-log";

interface MessageListProps {
  messages: Message[];
  streamingContent: string;
  isStreaming: boolean;
  isLoading?: boolean;
  selectedMessageId?: string | null;
  logByMessageId?: Map<string, InferenceLog>;
  onSelectMessage?: (messageId: string) => void;
}

function MessageSkeleton() {
  return (
    <div className="space-y-8 px-4 py-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3">
          <Skeleton className="h-8 w-8 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function MessageList({
  messages,
  streamingContent,
  isStreaming,
  isLoading,
  selectedMessageId,
  logByMessageId,
  onSelectMessage,
}: MessageListProps) {
  const scrollDeps = [
    messages.length,
    messages.at(-1)?.id,
    streamingContent.length,
    isStreaming,
  ];
  const { containerRef, handleScroll } = useAutoScroll<HTMLDivElement>(
    scrollDeps,
  );

  if (isLoading) {
    return <MessageSkeleton />;
  }

  const showTypingOnly = isStreaming && !streamingContent;

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto scrollbar-thin"
    >
      <div className="mx-auto flex w-full max-w-chat flex-col gap-8 px-4 py-8 md:px-6">
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isSelected={selectedMessageId === message.id}
            hasTrace={logByMessageId?.has(message.id)}
            onSelect={
              onSelectMessage && logByMessageId?.has(message.id)
                ? () => onSelectMessage(message.id)
                : undefined
            }
          />
        ))}

        {isStreaming &&
          (showTypingOnly ? (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-muted ring-1 ring-brand/30">
                <span className="sr-only">Assistant</span>
              </div>
              <TypingIndicator />
            </div>
          ) : (
            <StreamingBubble content={streamingContent} showCursor />
          ))}

        <div className="h-4 shrink-0" aria-hidden />
      </div>
    </div>
  );
}
