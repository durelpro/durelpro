import { cn } from "@/lib/cn";
import { ZapataMonogram } from "@/components/brand/ZapataLogo";

export function ZapataLoader({
  label = "Chargement de ZAPATA Shop…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-4 py-12 text-center",
        className
      )}
    >
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="absolute h-16 w-16 rounded-2xl border border-[var(--color-gold-border)] animate-pulse"
        />
        <ZapataMonogram variant="gold" size={48} animated />
      </div>
      <p className="text-xs font-medium uppercase tracking-[0.22em] text-[var(--color-fg-muted)]">
        {label}
      </p>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("skeleton-shimmer rounded-lg", className)}
    />
  );
}
