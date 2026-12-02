"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ZapataLogo } from "@/components/brand/ZapataLogo";
import { usePreferences } from "@/components/providers/AppProviders";

export function Footer() {
  const { dict, locale } = usePreferences();

  return (
    <footer className="mt-16 border-t border-[var(--color-border)] bg-[var(--color-bg-subtle)] pb-24 md:mt-24 md:pb-0">
      <div className="luxury-hairline" aria-hidden="true" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 lg:px-10">
        <div className="space-y-4 md:col-span-5">
          <ZapataLogo variant="gold" size="sm" />
          <p className="max-w-sm text-sm leading-relaxed text-[var(--color-fg-muted)]">
            {dict.footer.tagline}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {["Mobile Money", "Orange Money", "MTN MoMo", "Visa / Mastercard"].map(
              (method) => (
                <span
                  key={method}
                  className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[10px] font-medium tracking-wider text-[var(--color-fg-muted)]"
                >
                  {method}
                </span>
              )
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:col-span-7">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-gold-text)]">
              {dict.footer.navigationTitle}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { href: "/catalogue", label: dict.nav.catalogue },
                { href: "/collections", label: dict.nav.collections },
                { href: "/nouveautes", label: dict.nav.newArrivals },
                { href: "/tendances", label: dict.nav.trending },
                { href: "/promotions", label: dict.nav.promotions },
                { href: "/styliste-ia", label: locale === "fr" ? "Styliste IA" : "AI Stylist" },
                { href: "/a-propos", label: dict.nav.about },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1 text-[var(--color-fg-muted)] transition-colors hover:text-[var(--color-gold-text)]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-gold-text)]">
              {dict.footer.marketsTitle}
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-[var(--color-fg-muted)]">
              {dict.footer.marketsList.map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
            <div className="mt-5 flex flex-col gap-2 border-t border-[var(--color-border)] pt-4 text-xs">
              <Link
                href="/livraison-et-retours"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {locale === "fr" ? "Livraison & Retours" : "Shipping & Returns"}
              </Link>
              <Link
                href="/guide-des-tailles"
                className="text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                {locale === "fr" ? "Guide des tailles" : "Size Guide"}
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
                {locale === "fr" ? "Mentions légales" : "Legal Notice"}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--color-border)]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-[var(--color-fg-muted)] sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <p>
            © {new Date().getFullYear()} {dict.footer.copyright}
          </p>
          <p className="text-[var(--color-camel)]">{dict.footer.legalNote}</p>
        </div>
      </div>
    </footer>
  );
}
