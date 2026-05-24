import { MessageSquare } from "lucide-react";
import { cn } from "../../lib/cn";
import type { ConversationSummary } from "../../types/chat";

interface ConversationItemProps {
  conversation: ConversationSummary;
  isActive: boolean;
  onSelect: () => void;
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export function ConversationItem({
  conversation,
  isActive,
  onSelect,
}: ConversationItemProps) {
  const preview =
    conversation.messages[0]?.content ??
    `${conversation._count.messages} messages`;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition",
        isActive
          ? "bg-sidebar-active text-ink"
          : "text-ink-muted hover:bg-sidebar-hover hover:text-ink",
      )}
    >
      <MessageSquare
        className={cn(
          "mt-0.5 h-4 w-4 shrink-0",
          isActive ? "text-brand" : "text-ink-faint group-hover:text-ink-muted",
        )}
      />
      <div className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">
          {conversation.title ?? "Untitled"}
        </span>
        <span className="mt-0.5 block truncate text-xs text-ink-faint">
          {preview}
        </span>
      </div>
      <span className="shrink-0 text-[10px] text-ink-faint">
        {formatRelativeTime(conversation.updatedAt)}
      </span>
    </button>
  );
}
