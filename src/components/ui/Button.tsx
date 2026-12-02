import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "gold-shine-btn bg-[var(--color-gold)] text-[#070709] font-semibold hover:brightness-110 active:scale-[0.97] shadow-[var(--shadow-gold-glow)]",
  secondary:
    "bg-[var(--color-surface-elevated)] text-[var(--color-fg)] border border-[var(--color-border-strong)] hover:border-[var(--color-gold-border)] hover:bg-[var(--color-surface)] active:scale-[0.98]",
  outline:
    "bg-transparent text-[var(--color-gold-text)] border border-[var(--color-gold-border)] hover:bg-[var(--color-gold-soft)] active:scale-[0.98]",
  ghost:
    "bg-transparent text-[var(--color-fg)] hover:bg-[var(--color-surface-elevated)] active:scale-[0.98]",
  danger:
    "bg-[var(--color-danger)] text-white hover:brightness-110 active:scale-[0.98]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 text-xs tracking-wide",
  md: "min-h-11 px-5 text-sm tracking-wide",
  lg: "min-h-12 px-7 text-sm font-semibold tracking-wider uppercase",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      type = "button",
      children,
      ...props
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(
          "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);
