"use client";

import Link from "next/link";
import { ZapataLogo } from "@/components/brand/ZapataLogo";
import { usePreferences } from "@/components/providers/AppProviders";

export function Footer() {
  const { dict } = usePreferences();

  return (
    <footer className="mt-20 border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)]">
      <div className="luxury-hairline" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-10">
        <div className="space-y-4">
          <ZapataLogo variant="gold" size="sm" />
          <p className="max-w-sm text-sm leading-relaxed text-[var(--color-fg-muted)]">
            {dict.footer.tagline}
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-gold-text)]">
            {dict.footer.navigationTitle}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link
                href="/catalogue"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {dict.nav.catalogue}
              </Link>
            </li>
            <li>
              <Link
                href="/collections"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {dict.nav.collections}
              </Link>
            </li>
            <li>
              <Link
                href="/nouveautes"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {dict.nav.newArrivals}
              </Link>
            </li>
            <li>
              <Link
                href="/tendances"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {dict.nav.trending}
              </Link>
            </li>
            <li>
              <Link
                href="/promotions"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {dict.nav.promotions}
              </Link>
            </li>
            <li>
              <Link
                href="/a-propos"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {dict.nav.about}
              </Link>
            </li>
            <li>
              <Link
                href="/design-system"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {dict.nav.designSystem}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-gold-text)]">
            {dict.footer.marketsTitle}
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-[var(--color-fg-muted)]">
            {dict.footer.marketsList.map((entry) => (
              <li key={entry}>{entry}</li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-[var(--color-border)] pt-4 text-xs">
            <Link
              href="/livraison-et-retours"
              className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
            >
              Livraison & Retours
            </Link>
            <Link
              href="/guide-des-tailles"
              className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
            >
              Guide des tailles
            </Link>
            <Link
              href="/contact"
              className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
            >
              Contact
            </Link>
            <Link
              href="/mentions-legales"
              className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
            >
              Mentions légales
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--color-border)]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-[var(--color-fg-muted)] sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <p>© {new Date().getFullYear()} {dict.footer.copyright}</p>
          <p>{dict.footer.legalNote}</p>
        </div>
      </div>
    </footer>
  );
}
