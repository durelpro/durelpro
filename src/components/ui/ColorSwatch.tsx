"use client";

import { cn } from "@/lib/cn";

export interface ColorSwatchOption {
  name: string;
  hex: string;
  available?: boolean;
}

export interface ColorSwatchGroupProps {
  options: readonly ColorSwatchOption[];
  selectedName?: string;
  onSelect?: (option: ColorSwatchOption) => void;
  label?: string;
  className?: string;
}

export function ColorSwatchGroup({
  options,
  selectedName,
  onSelect,
  label = "Couleurs disponibles",
  className,
}: ColorSwatchGroupProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]">
        {label}
        {selectedName ? ` : ${selectedName}` : ""}
      </span>
      <div className="flex flex-wrap items-center gap-2.5" role="group" aria-label={label}>
        {options.map((option) => {
          const isSelected = selectedName === option.name;
          const isAvailable = option.available !== false;
          return (
            <button
              key={option.name}
              type="button"
              disabled={!isAvailable}
              onClick={() => onSelect?.(option)}
              aria-label={`${option.name}${isAvailable ? "" : " (épuisé)"}`}
              aria-pressed={isSelected}
              title={option.name}
              className={cn(
                "relative flex h-9 w-9 items-center justify-center rounded-full border transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-45",
                isSelected
                  ? "border-[var(--color-gold)] ring-2 ring-[var(--color-gold)] ring-offset-2 ring-offset-[var(--color-bg)]"
                  : "border-[var(--color-border-strong)] hover:border-[var(--color-gold-border)]"
              )}
            >
              <span
                className="h-6 w-6 rounded-full border border-black/20"
                style={{ backgroundColor: option.hex }}
              />
              {!isAvailable && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute h-[1.5px] w-7 -rotate-45 bg-[var(--color-danger)]"
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
