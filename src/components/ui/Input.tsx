import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helperText, error, id, className, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]"
      >
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={cn(
          "min-h-11 w-full rounded-xl border bg-[var(--color-bg-subtle)] px-3.5 text-base text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)]/60 transition-colors sm:text-sm",
          error
            ? "border-[var(--color-danger)]"
            : "border-[var(--color-border-strong)] focus:border-[var(--color-gold)]",
          className
        )}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-[var(--color-danger-text)]">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-xs text-[var(--color-fg-muted)]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});
