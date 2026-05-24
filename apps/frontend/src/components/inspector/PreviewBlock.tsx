interface PreviewBlockProps {
  label: string;
  content: string | null | undefined;
  emptyLabel?: string;
}

export function PreviewBlock({
  label,
  content,
  emptyLabel = "No preview captured",
}: PreviewBlockProps) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
        {label}
      </p>
      <pre className="max-h-40 overflow-auto rounded-lg border border-white/5 bg-black/30 p-3 font-mono text-[11px] leading-relaxed text-ink-muted scrollbar-thin whitespace-pre-wrap break-words">
        {content?.trim() ? content : emptyLabel}
      </pre>
    </div>
  );
}
