import { Plus, X } from "lucide-react";
import { ConversationItem } from "./ConversationItem";
import { Button } from "../ui/Button";
import { Skeleton } from "../ui/Skeleton";
import { cn } from "../../lib/cn";
import type { ConversationSummary } from "../../types/chat";

interface ConversationSidebarProps {
  conversations: ConversationSummary[];
  activeId: string | null;
  isLoading: boolean;
  isOpen: boolean;
  isMobile: boolean;
  onSelect: (id: string) => void;
  onNew: () => void;
  onClose: () => void;
}

function SidebarSkeleton() {
  return (
    <div className="space-y-2 px-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-14 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function ConversationSidebar({
  conversations,
  activeId,
  isLoading,
  isOpen,
  isMobile,
  onSelect,
  onNew,
  onClose,
}: ConversationSidebarProps) {
  return (
    <>
      {isMobile && isOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      ) : null}

      <aside
        className={cn(
          "flex h-full w-[280px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar",
          "transition-transform duration-300 ease-out",
          isMobile
            ? cn(
                "fixed inset-y-0 left-0 z-50 shadow-panel",
                isOpen ? "translate-x-0" : "-translate-x-full",
              )
            : "relative translate-x-0",
        )}
      >
        <div className="flex items-center justify-between border-b border-sidebar-border px-4 py-4">
          <div>
            <p className="text-sm font-semibold text-ink">LLM Observability</p>
            <p className="text-xs text-ink-faint">Chat workspace</p>
          </div>
          {isMobile ? (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          ) : null}
        </div>

        <div className="p-3">
          <Button
            variant="secondary"
            className="w-full justify-center"
            onClick={onNew}
          >
            <Plus className="h-4 w-4" />
            New chat
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 pb-4">
          {isLoading ? <SidebarSkeleton /> : null}

          {!isLoading && conversations.length === 0 ? (
            <p className="px-3 py-4 text-xs text-ink-faint">
              No conversations yet.
            </p>
          ) : null}

          {activeId === null && !isLoading ? (
            <p className="mx-2 mb-2 rounded-lg bg-brand-muted/50 px-3 py-2 text-xs text-brand">
              Draft — send a message to create a conversation
            </p>
          ) : null}

          <ul className="space-y-0.5">
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <ConversationItem
                  conversation={conversation}
                  isActive={conversation.id === activeId}
                  onSelect={() => {
                    onSelect(conversation.id);
                    if (isMobile) onClose();
                  }}
                />
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
