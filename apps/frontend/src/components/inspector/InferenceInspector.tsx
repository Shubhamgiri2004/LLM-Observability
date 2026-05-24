import {
  Activity,
  Hash,
  X,
  Zap,
} from "lucide-react";
import { Button } from "../ui/Button";
import { Skeleton } from "../ui/Skeleton";
import { MetricRow } from "./MetricRow";
import { PreviewBlock } from "./PreviewBlock";
import { InspectorSection } from "./InspectorSection";
import { cn } from "../../lib/cn";
import type { InferenceLog } from "../../types/inference-log";
import type { Message } from "../../types/chat";

interface InferenceInspectorProps {
  logs: InferenceLog[];
  selectedLog: InferenceLog | null;
  selectedMessage: Message | null;
  isLoading: boolean;
  error: Error | null;
  isOpen: boolean;
  isMobile: boolean;
  onClose: () => void;
  onSelectLog: (log: InferenceLog) => void;
}

const statusConfig: Record<
  string,
  { label: string; className: string }
> = {
  SUCCESS: {
    label: "Success",
    className: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30",
  },
  ERROR: {
    label: "Error",
    className: "bg-red-500/15 text-red-400 ring-red-500/30",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-amber-500/15 text-amber-400 ring-amber-500/30",
  },
};

function formatTs(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function InferenceInspector({
  logs,
  selectedLog,
  selectedMessage,
  isLoading,
  error,
  isOpen,
  isMobile,
  onClose,
  onSelectLog,
}: InferenceInspectorProps) {
  if (!isOpen && isMobile) return null;

  const status = selectedLog
    ? (statusConfig[selectedLog.status] ?? {
        label: selectedLog.status,
        className: "bg-white/10 text-ink-muted",
      })
    : null;

  return (
    <>
      {isMobile && isOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm xl:hidden"
          onClick={onClose}
          aria-label="Close inspector"
        />
      ) : null}

      <aside
        className={cn(
          "flex h-full w-full shrink-0 flex-col border-l border-sidebar-border bg-[#0a0a0b]",
          isMobile
            ? cn(
                "fixed inset-y-0 right-0 z-50 w-full max-w-md shadow-panel transition-transform duration-300",
                isOpen ? "translate-x-0" : "translate-x-full",
              )
            : "hidden w-[380px] lg:flex",
        )}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-white/5 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 ring-1 ring-violet-500/25">
              <Activity className="h-4 w-4 text-violet-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Inference Inspector</p>
              <p className="text-[11px] text-ink-faint">Langfuse-style telemetry</p>
            </div>
          </div>
          {isMobile ? (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          ) : null}
        </header>

        <div className="flex min-h-0 flex-1 flex-col">
          {/* Log timeline */}
          <div className="shrink-0 border-b border-white/5 p-3">
            <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
              Trace runs ({logs.length})
            </p>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : null}

            {error ? (
              <p className="rounded-lg bg-red-500/10 px-2 py-2 text-xs text-red-400">
                {error.message}
              </p>
            ) : null}

            {!isLoading && !error && logs.length === 0 ? (
              <p className="px-1 text-xs text-ink-faint">
                No inference runs yet. Send a message to generate traces.
              </p>
            ) : null}

            <ul className="max-h-32 space-y-1 overflow-y-auto scrollbar-thin">
              {logs.map((log) => {
                const isActive = selectedLog?.id === log.id;
                const cfg = statusConfig[log.status];
                return (
                  <li key={log.id}>
                    <button
                      type="button"
                      onClick={() => onSelectLog(log)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition",
                        isActive
                          ? "bg-violet-500/15 ring-1 ring-violet-500/30"
                          : "hover:bg-white/5",
                      )}
                    >
                      <span className="truncate font-mono text-[11px] text-ink-muted">
                        {log.model}
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <span className="text-[10px] text-ink-faint">
                          {log.latencyMs}ms
                        </span>
                        <span
                          className={cn(
                            "rounded px-1 py-0.5 text-[9px] font-medium uppercase",
                            cfg?.className,
                          )}
                        >
                          {log.status}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Detail pane */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
            {!selectedLog ? (
              <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                <Zap className="mb-3 h-8 w-8 text-ink-faint/50" />
                <p className="text-sm text-ink-muted">
                  Select an assistant message or a trace run to inspect inference
                  metadata.
                </p>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                {status ? (
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1",
                      status.className,
                    )}
                  >
                    {status.label}
                  </span>
                ) : null}

                {selectedMessage ? (
                  <p className="text-xs text-ink-faint line-clamp-2">
                    Linked to assistant message ·{" "}
                    {formatTs(selectedMessage.createdAt)}
                  </p>
                ) : null}

                <InspectorSection title="Model">
                  <dl>
                    <MetricRow label="Provider" value={selectedLog.provider} mono />
                    <MetricRow label="Model" value={selectedLog.model} mono />
                    <MetricRow
                      label="Latency"
                      value={`${selectedLog.latencyMs} ms`}
                      mono
                    />
                  </dl>
                </InspectorSection>

                <InspectorSection title="Tokens">
                  <dl className="grid grid-cols-1 gap-0">
                    <MetricRow
                      label="Prompt"
                      value={selectedLog.promptTokens}
                      mono
                    />
                    <MetricRow
                      label="Completion"
                      value={selectedLog.completionTokens}
                      mono
                    />
                    <MetricRow
                      label="Total"
                      value={selectedLog.totalTokens}
                      mono
                    />
                  </dl>
                </InspectorSection>

                <InspectorSection title="Timestamps">
                  <dl>
                    <MetricRow
                      label="Started"
                      value={formatTs(selectedLog.startedAt)}
                    />
                    <MetricRow
                      label="Completed"
                      value={formatTs(selectedLog.completedAt)}
                    />
                    <MetricRow
                      label="Recorded"
                      value={formatTs(selectedLog.createdAt)}
                    />
                  </dl>
                </InspectorSection>

                <PreviewBlock
                  label="Request preview"
                  content={selectedLog.inputPreview}
                />
                <PreviewBlock
                  label="Response preview"
                  content={selectedLog.outputPreview}
                />

                {selectedLog.errorMessage ? (
                  <InspectorSection title="Error">
                    <p className="font-mono text-xs text-red-400">
                      {selectedLog.errorMessage}
                    </p>
                  </InspectorSection>
                ) : null}

                <div className="flex items-center gap-2 pt-2 text-[10px] text-ink-faint">
                  <Hash className="h-3 w-3" />
                  <span className="truncate font-mono">{selectedLog.id}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
