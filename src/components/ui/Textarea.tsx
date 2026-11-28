import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    { label, helperText, error, id, className, rows = 4, ...props },
    ref
  ) {
    const generatedId = useId();
    const textareaId = id ?? generatedId;
    const helperId = `${textareaId}-helper`;
    const errorId = `${textareaId}-error`;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={textareaId}
          className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]"
        >
          {label}
        </label>
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            "w-full rounded-lg border bg-[var(--color-bg-subtle)] p-3.5 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-muted)]/60 transition-colors",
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
  }
);
