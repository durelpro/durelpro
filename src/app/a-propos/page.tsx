"use client";

import Link from "next/link";
import { CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  GoldAmbientHalo,
  LuxuryReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";

export default function AboutPage() {
  const { dict } = usePreferences();

  return (
    <div className="relative overflow-x-clip">
      <GoldAmbientHalo />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
        <LuxuryReveal className="space-y-4">
          <Badge variant="gold">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {dict.aboutPage.eyebrow}
          </Badge>
          <h1 className="font-display text-4xl font-semibold leading-tight text-[var(--color-fg)] sm:text-5xl">
            {dict.aboutPage.heading}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[var(--color-fg-muted)] sm:text-lg">
            {dict.aboutPage.lead}
          </p>
        </LuxuryReveal>

        <div className="luxury-hairline my-9" aria-hidden="true" />

        <StaggerContainer className="grid gap-5 md:grid-cols-2">
          <StaggerItem>
            <Card variant="luxury" className="h-full">
              <CardHeader>
                <CardTitle className="text-2xl">
                  {dict.aboutPage.manifestoTitle}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="leading-relaxed">{dict.aboutPage.manifestoBody}</p>
              </CardContent>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card variant="elevated" className="h-full">
              <CardHeader>
                <CardTitle className="text-2xl">
                  {dict.aboutPage.marketsTitle}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="leading-relaxed">{dict.aboutPage.marketsBody}</p>
              </CardContent>
            </Card>
          </StaggerItem>
        </StaggerContainer>

        <LuxuryReveal delay={0.1}>
          <Card variant="default" className="mt-6">
            <CardHeader>
              <CardTitle className="text-2xl">
                {dict.aboutPage.commitmentsTitle}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3.5">
                {dict.aboutPage.commitments.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-gold-text)]"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed text-[var(--color-fg)]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </LuxuryReveal>

        <LuxuryReveal delay={0.15} className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/catalogue"
            className="gold-shine-btn inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--color-gold)] px-6 text-sm font-semibold text-[#070709] shadow-[var(--shadow-gold-glow)] transition-transform active:scale-[0.98]"
          >
            {dict.hero.ctaCatalogue}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/collections"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[var(--color-gold-border)] px-6 text-sm font-medium text-[var(--color-gold-text)] hover:bg-[var(--color-gold-soft)]"
          >
            {dict.nav.collections}
          </Link>
        </LuxuryReveal>
      </div>
    </div>
  );
}
