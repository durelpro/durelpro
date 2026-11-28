import { forwardRef, useId, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: readonly SelectOption[];
  helperText?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    { label, options, helperText, error, id, className, ...props },
    ref
  ) {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const helperId = `${selectId}-helper`;
    const errorId = `${selectId}-error`;

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={selectId}
          className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]"
        >
          {label}
        </label>
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          className={cn(
            "min-h-11 w-full rounded-lg border bg-[var(--color-bg-subtle)] px-3.5 text-sm text-[var(--color-fg)] transition-colors cursor-pointer",
            error
              ? "border-[var(--color-danger)]"
              : "border-[var(--color-border-strong)] focus:border-[var(--color-gold)]",
            className
          )}
          {...props}
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={opt.disabled}
              className="bg-[var(--color-surface)] text-[var(--color-fg)]"
            >
              {opt.label}
            </option>
          ))}
        </select>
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
