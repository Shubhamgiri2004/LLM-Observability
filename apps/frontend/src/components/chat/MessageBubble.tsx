import { BarChart2 } from "lucide-react";
import { Avatar } from "../ui/Avatar";
import { Markdown } from "../ui/Markdown";
import { cn } from "../../lib/cn";
import type { Message } from "../../types/chat";

interface MessageBubbleProps {
  message: Message;
  isSelected?: boolean;
  hasTrace?: boolean;
  onSelect?: () => void;
}

export function MessageBubble({
  message,
  isSelected,
  hasTrace,
  onSelect,
}: MessageBubbleProps) {
  const isUser = message.role === "USER";
  const isAssistant = message.role === "ASSISTANT";
  const selectable = isAssistant && hasTrace && onSelect;

  if (isUser) {
    return (
      <div className="flex justify-end gap-3 animate-fade-in">
        <div className="max-w-[min(85%,42rem)] rounded-3xl bg-bubble-user px-4 py-2.5 text-[15px] leading-7 text-ink">
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <Avatar role="user" className="mt-1 hidden sm:flex" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group flex gap-3 animate-fade-in rounded-2xl transition",
        selectable && "cursor-pointer",
        isSelected && "bg-violet-500/10 ring-1 ring-violet-500/25 -mx-2 px-2 py-2",
      )}
      onClick={selectable ? onSelect : undefined}
      onKeyDown={
        selectable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect?.();
              }
            }
          : undefined
      }
      role={selectable ? "button" : undefined}
      tabIndex={selectable ? 0 : undefined}
    >
      <Avatar role="assistant" className="mt-1" />
      <div className="min-w-0 flex-1 max-w-chat">
        <Markdown content={message.content} />
        {hasTrace ? (
          <p
            className={cn(
              "mt-2 flex items-center gap-1 text-[11px] transition",
              isSelected ? "text-violet-400" : "text-ink-faint opacity-0 group-hover:opacity-100",
            )}
          >
            <BarChart2 className="h-3 w-3" />
            {isSelected ? "Viewing trace" : "Click to inspect inference"}
          </p>
        ) : null}
      </div>
    </div>
  );
}

interface StreamingBubbleProps {
  content: string;
  showCursor?: boolean;
}

export function StreamingBubble({
  content,
  showCursor = true,
}: StreamingBubbleProps) {
  return (
    <div className="flex gap-3 animate-fade-in">
      <Avatar role="assistant" className="mt-1" />
      <div className="min-w-0 flex-1 max-w-chat">
        {content ? <Markdown content={content} /> : null}
        {showCursor ? (
          <span
            className={cn(
              "inline-block h-5 w-0.5 translate-y-0.5 bg-brand",
              content ? "ml-0.5" : "",
            )}
            style={{ animation: "pulseSoft 1s ease-in-out infinite" }}
          />
        ) : null}
      </div>
    </div>
  );
}
