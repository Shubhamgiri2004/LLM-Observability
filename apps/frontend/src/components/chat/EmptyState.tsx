import { Sparkles } from "lucide-react";

const suggestions = [
  "Explain how LLM observability helps debug production issues",
  "Write a TypeScript function to retry failed API calls",
  "What metrics should I track for OpenAI inference?",
];

interface EmptyStateProps {
  onSuggestionClick: (text: string) => void;
}

export function EmptyState({ onSuggestionClick }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 animate-fade-in">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-muted ring-1 ring-brand/25">
        <Sparkles className="h-7 w-7 text-brand" />
      </div>

      <h2 className="text-center text-2xl font-semibold tracking-tight text-ink">
        How can I help you today?
      </h2>
      <p className="mt-2 max-w-md text-center text-sm text-ink-muted">
        Type a message below or pick a prompt. A conversation is created when
        you send your first message.
      </p>

      <div className="mt-10 grid w-full max-w-2xl gap-2 sm:grid-cols-3">
        {suggestions.map((text) => (
          <button
            key={text}
            type="button"
            onClick={() => onSuggestionClick(text)}
            className="rounded-2xl border border-white/10 bg-canvas-muted px-4 py-3 text-left text-sm text-ink-muted transition hover:border-white/20 hover:bg-sidebar-hover hover:text-ink"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}
