"use client";

import Link from "next/link";
import { WifiOff, RefreshCw } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function OfflinePage() {
  const { dict } = usePreferences();

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-12">
      <Card variant="luxury" className="w-full text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]">
          <WifiOff className="h-6 w-6" aria-hidden="true" />
        </div>
        <Badge variant="gold" className="mb-3">
          {dict.offlinePage.eyebrow}
        </Badge>
        <h1 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
          {dict.offlinePage.heading}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-fg-muted)]">
          {dict.offlinePage.description}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button
            variant="primary"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {dict.offlinePage.retry}
          </Button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--color-border-strong)] px-5 text-sm font-medium text-[var(--color-fg)] hover:border-[var(--color-gold-border)]"
          >
            {dict.offlinePage.goHome}
          </Link>
        </div>
      </Card>
    </div>
  );
}
