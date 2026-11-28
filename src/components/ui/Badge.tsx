import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "gold"
  | "neutral"
  | "success"
  | "promo"
  | "warning"
  | "illustrative";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  gold: "bg-[var(--color-gold-soft)] text-[var(--color-gold-text)] border-[var(--color-gold-border)]",
  neutral:
    "bg-[var(--color-surface-elevated)] text-[var(--color-fg-muted)] border-[var(--color-border)]",
  success:
    "bg-[var(--color-emerald)]/20 text-[var(--color-emerald-text)] border-[var(--color-emerald)]/50",
  promo:
    "bg-[var(--color-bordeaux)] text-[#FDF9F2] border-[var(--color-gold-border)]",
  warning:
    "bg-amber-500/15 text-amber-300 border-amber-500/40",
  illustrative:
    "bg-[var(--color-midnight)] text-[#E2E8F0] border-[var(--color-border-strong)]",
};

export function Badge({
  variant = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium tracking-[0.12em] uppercase",
        BADGE_CLASSES[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
