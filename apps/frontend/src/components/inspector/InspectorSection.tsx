import type { ReactNode } from "react";

interface InspectorSectionProps {
  title: string;
  children: ReactNode;
}

export function InspectorSection({ title, children }: InspectorSectionProps) {
  return (
    <section className="space-y-2">
      <h3 className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
        {title}
      </h3>
      <div className="rounded-xl border border-white/5 bg-canvas-muted/80 p-3">
        {children}
      </div>
    </section>
  );
}
