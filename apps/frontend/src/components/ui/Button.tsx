import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { Spinner } from "./Spinner";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "icon";
  loading?: boolean;
}

const variants = {
  primary:
    "bg-brand text-white hover:bg-brand-hover shadow-sm disabled:opacity-50",
  secondary:
    "bg-white/10 text-ink hover:bg-white/15 disabled:opacity-50",
  ghost: "text-ink-muted hover:bg-sidebar-hover hover:text-ink",
  danger:
    "border border-red-500/40 text-red-400 hover:bg-red-500/10 disabled:opacity-50",
};

const sizes = {
  sm: "h-8 px-3 text-xs rounded-lg",
  md: "h-10 px-4 text-sm rounded-xl",
  icon: "h-9 w-9 rounded-lg inline-flex items-center justify-center",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  loading,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : null}
      {children}
    </button>
  );
}
