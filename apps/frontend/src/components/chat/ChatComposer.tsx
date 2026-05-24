import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowUp, Square } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "../ui/Button";

interface ChatComposerProps {
  disabled?: boolean;
  isStreaming: boolean;
  onSend: (content: string) => void;
  onCancel: () => void;
}

export function ChatComposer({
  disabled,
  isStreaming,
  onSend,
  onCancel,
}: ChatComposerProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSend = value.trim().length > 0 && !disabled && !isStreaming;

  const submit = () => {
    const content = value.trim();
    if (!content || disabled || isStreaming) return;
    onSend(content);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  return (
    <div className="border-t border-white/5 bg-canvas-subtle/80 px-4 py-4 backdrop-blur-md md:px-6">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-chat"
      >
        <div
          className={cn(
            "relative flex items-end gap-2 rounded-3xl bg-canvas-muted shadow-input",
            "ring-1 ring-white/10 focus-within:ring-brand/40 transition-shadow",
          )}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={handleInput}
            rows={1}
            placeholder="Message the assistant..."
            disabled={disabled && !isStreaming}
            className="max-h-[200px] min-h-[52px] flex-1 resize-none bg-transparent px-4 py-3.5 text-[15px] leading-6 text-ink placeholder:text-ink-faint focus:outline-none disabled:opacity-50"
          />

          {isStreaming ? (
            <Button
              type="button"
              variant="danger"
              size="icon"
              onClick={onCancel}
              className="mb-2 mr-2 shrink-0"
              aria-label="Stop generating"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </Button>
          ) : (
            <button
              type="submit"
              disabled={!canSend}
              className={cn(
                "mb-2 mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition",
                canSend
                  ? "bg-brand text-white hover:bg-brand-hover"
                  : "bg-white/10 text-ink-faint cursor-not-allowed",
              )}
              aria-label="Send message"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          )}
        </div>

        <p className="mt-2 text-center text-xs text-ink-faint">
          Shift + Enter for a new line. Inference logs are captured automatically.
        </p>
      </form>
    </div>
  );
}
