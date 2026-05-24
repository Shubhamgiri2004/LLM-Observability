import type { ReactNode } from "react";

interface AppShellProps {
  sidebar: ReactNode;
  main: ReactNode;
  inspector: ReactNode;
}

export function AppShell({ sidebar, main, inspector }: AppShellProps) {
  return (
    <div className="flex h-[100dvh] overflow-hidden bg-canvas">
      {sidebar}
      <div className="flex min-w-0 flex-1 flex-col">{main}</div>
      {inspector}
    </div>
  );
}
