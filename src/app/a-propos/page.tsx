"use client";

import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export default function AboutPage() {
  const { dict } = usePreferences();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-10">
      <div className="space-y-4">
        <Badge variant="gold">{dict.aboutPage.eyebrow}</Badge>
        <h1 className="font-display text-4xl font-semibold leading-tight text-[var(--color-fg)] sm:text-5xl">
          {dict.aboutPage.heading}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[var(--color-fg-muted)] sm:text-lg">
          {dict.aboutPage.lead}
        </p>
      </div>

      <div className="luxury-hairline my-10" aria-hidden="true" />

      <div className="grid gap-6 md:grid-cols-2">
        <Card variant="luxury">
          <CardHeader>
            <CardTitle>{dict.aboutPage.manifestoTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed">{dict.aboutPage.manifestoBody}</p>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>{dict.aboutPage.marketsTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed">{dict.aboutPage.marketsBody}</p>
          </CardContent>
        </Card>
      </div>

      <Card variant="default" className="mt-8">
        <CardHeader>
          <CardTitle>{dict.aboutPage.commitmentsTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {dict.aboutPage.commitments.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold-text)]"
                  aria-hidden="true"
                />
                <span className="leading-relaxed text-[var(--color-fg)]">{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/catalogue"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--color-gold)] px-5 text-sm font-semibold text-[#09090B] hover:brightness-110"
        >
          {dict.hero.ctaCatalogue}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/design-system"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--color-gold-border)] px-5 text-sm font-medium text-[var(--color-gold-text)] hover:bg-[var(--color-gold-soft)]"
        >
          {dict.hero.ctaDesignSystem}
        </Link>
      </div>
    </div>
  );
}
