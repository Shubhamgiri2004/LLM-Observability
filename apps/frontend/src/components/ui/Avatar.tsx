import { Bot, User } from "lucide-react";
import { cn } from "../../lib/cn";

interface AvatarProps {
  role: "user" | "assistant";
  className?: string;
}

export function Avatar({ role, className }: AvatarProps) {
  const isUser = role === "user";

  return (
    <div
      className={cn(
        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
        isUser ? "bg-bubble-user" : "bg-brand-muted ring-1 ring-brand/30",
        className,
      )}
      aria-hidden
    >
      {isUser ? (
        <User className="h-4 w-4 text-ink-muted" />
      ) : (
        <Bot className="h-4 w-4 text-brand" />
      )}
    </div>
  );
}
