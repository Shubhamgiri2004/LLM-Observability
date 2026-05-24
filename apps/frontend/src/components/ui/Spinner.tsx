import { cn } from "../../lib/cn";

interface SpinnerProps {
  className?: string;
  size?: "sm" | "md";
}

export function Spinner({ className, size = "md" }: SpinnerProps) {
  return (
    <span
      className={cn(
        "inline-block animate-spin rounded-full border-2 border-white/20 border-t-brand",
        size === "sm" ? "h-4 w-4" : "h-5 w-5",
        className,
      )}
      role="status"
      aria-label="Loading"
    />
  );
}
