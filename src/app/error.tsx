"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { dict } = usePreferences();

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-12">
      <Card variant="luxury" className="w-full text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-danger)]/40 bg-[var(--color-danger)]/10 text-[var(--color-danger-text)]">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
          {dict.errors.genericTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-fg-muted)]">
          {dict.errors.genericDescription}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={reset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {dict.errors.retry}
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--color-border-strong)] px-5 text-sm font-medium text-[var(--color-fg)] hover:border-[var(--color-gold-border)]"
          >
            {dict.errors.backHome}
          </Link>
        </div>
      </Card>
    </div>
  );
}
