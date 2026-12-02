import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type CardVariant = "default" | "elevated" | "luxury" | "interactive";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const CARD_CLASSES: Record<CardVariant, string> = {
  default: "bg-[var(--color-surface)] border border-[var(--color-border)]",
  elevated:
    "bg-[var(--color-surface-elevated)] border border-[var(--color-border-strong)] shadow-[var(--shadow-card)]",
  luxury:
    "bg-[var(--color-surface)] border border-[var(--color-gold-border)]/75 shadow-[var(--shadow-card)]",
  interactive:
    "bg-[var(--color-surface)] border border-[var(--color-border)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-gold-border)] hover:shadow-[var(--shadow-elevated)]",
};

export function Card({
  variant = "default",
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn("rounded-2xl p-4 sm:p-6", CARD_CLASSES[variant], className)}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-4 flex flex-col gap-1.5", className)} {...props} />;
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("font-display text-xl font-semibold tracking-tight text-[var(--color-fg)]", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("text-sm text-[var(--color-fg-muted)]", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4", className)}
      {...props}
    />
  );
}
