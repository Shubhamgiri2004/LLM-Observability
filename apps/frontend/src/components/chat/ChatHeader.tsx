import { Menu, PanelRight, Plus } from "lucide-react";
import { Button } from "../ui/Button";
import { cn } from "../../lib/cn";

interface ChatHeaderProps {
  title: string;
  onMenuClick: () => void;
  onNewChat: () => void;
  onToggleLogs?: () => void;
  logsOpen?: boolean;
  onToggleInspector?: () => void;
  inspectorOpen?: boolean;
  isCreating?: boolean;
  className?: string;
}

export function ChatHeader({
  title,
  onMenuClick,
  onNewChat,
  onToggleLogs,
  logsOpen,
  onToggleInspector,
  inspectorOpen,
  isCreating,
  className,
}: ChatHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-white/5",
        "bg-canvas/80 px-3 backdrop-blur-md md:px-4",
        className,
      )}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={onMenuClick}
        className="md:hidden"
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" />
      </Button>

      <h1 className="min-w-0 flex-1 truncate text-sm font-medium text-ink md:text-base">
        {title}
      </h1>

      <div className="flex items-center gap-1">
        {onToggleInspector ?? onToggleLogs ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleInspector ?? onToggleLogs}
            className={cn(
              (inspectorOpen ?? logsOpen) && "bg-sidebar-active text-ink",
            )}
            aria-label="Toggle inference inspector"
          >
            <PanelRight className="h-5 w-5" />
          </Button>
        ) : null}

        <Button
          variant="ghost"
          size="icon"
          onClick={onNewChat}
          loading={isCreating}
          aria-label="New conversation"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
}
