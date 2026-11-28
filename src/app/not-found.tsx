"use client";

import Link from "next/link";
import { usePreferences } from "@/components/providers/AppProviders";
import { Card } from "@/components/ui/Card";

export default function NotFound() {
  const { dict } = usePreferences();

  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-12">
      <Card variant="luxury" className="w-full text-center">
        <p className="font-display text-6xl font-semibold text-[var(--color-gold-text)]">
          {dict.errors.notFoundCode}
        </p>
        <h1 className="mt-3 font-display text-2xl font-semibold text-[var(--color-fg)]">
          {dict.errors.notFoundTitle}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-fg-muted)]">
          {dict.errors.notFoundDescription}
        </p>
        <div className="mt-6 flex justify-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-lg bg-[var(--color-gold)] px-6 text-sm font-semibold text-[#09090B] hover:brightness-110"
          >
            {dict.errors.backHome}
          </Link>
        </div>
      </Card>
    </div>
  );
}
