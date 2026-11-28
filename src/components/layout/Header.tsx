"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sparkles, Sun, X, Globe, Coins } from "lucide-react";
import { ZapataLogo } from "@/components/brand/ZapataLogo";
import { usePreferences } from "@/components/providers/AppProviders";
import { SUPPORTED_CURRENCIES } from "@/lib/currency";
import { SUPPORTED_LOCALES } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import type { ThemeMode } from "@/lib/theme";

const NAV_ITEMS = [
  { href: "/", key: "home" as const },
  { href: "/catalogue", key: "catalogue" as const },
  { href: "/collections", key: "collections" as const },
  { href: "/nouveautes", key: "newArrivals" as const },
  { href: "/tendances", key: "trending" as const },
  { href: "/promotions", key: "promotions" as const },
  { href: "/compte", key: "account" as const },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, setTheme, locale, setLocale, currency, setCurrency, dict } =
    usePreferences();

  const nextTheme: Record<ThemeMode, ThemeMode> = {
    dark: "light",
    light: "promo",
    promo: "dark",
  };

  const themeLabel =
    theme === "dark"
      ? dict.controls.themeDark
      : theme === "light"
        ? dict.controls.themeLight
        : dict.controls.themePromo;

  const ThemeIcon =
    theme === "dark" ? Moon : theme === "light" ? Sun : Sparkles;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          aria-label="ZAPATA Shop — Accueil"
          className="rounded-lg focus-visible:outline-2"
        >
          <ZapataLogo variant="gold" size="sm" animated />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors",
                  active
                    ? "bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]"
                    : "text-[var(--color-fg-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-fg)]"
                )}
              >
                {dict.nav[item.key]}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <div className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1">
            <Globe className="mr-1.5 h-3.5 w-3.5 text-[var(--color-gold-text)]" aria-hidden="true" />
            <label htmlFor="header-locale" className="sr-only">
              {dict.controls.languageLabel}
            </label>
            <select
              id="header-locale"
              value={locale}
              onChange={(e) => setLocale(e.target.value as "fr" | "en")}
              className="bg-transparent text-xs font-medium uppercase text-[var(--color-fg)] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc} value={loc} className="bg-[var(--color-surface)] text-[var(--color-fg)]">
                  {loc.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1">
            <Coins className="mr-1.5 h-3.5 w-3.5 text-[var(--color-gold-text)]" aria-hidden="true" />
            <label htmlFor="header-currency" className="sr-only">
              {dict.controls.currencyLabel}
            </label>
            <select
              id="header-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as "XAF" | "EUR" | "USD")}
              className="bg-transparent text-xs font-medium uppercase text-[var(--color-fg)] focus:outline-none cursor-pointer"
            >
              {SUPPORTED_CURRENCIES.map((cur) => (
                <option key={cur} value={cur} className="bg-[var(--color-surface)] text-[var(--color-fg)]">
                  {cur}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setTheme(nextTheme[theme])}
            aria-label={`${dict.controls.themeLabel}: ${themeLabel}`}
            title={`${dict.controls.themeLabel}: ${themeLabel}`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] px-3 text-xs font-medium text-[var(--color-gold-text)] transition-colors hover:brightness-110 cursor-pointer"
          >
            <ThemeIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden lg:inline">{themeLabel}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-fg)] md:hidden cursor-pointer"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-4 md:hidden"
        >
          <nav aria-label="Navigation mobile" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "min-h-11 flex items-center rounded-lg px-3 text-sm font-medium uppercase tracking-[0.14em]",
                    active
                      ? "bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]"
                      : "text-[var(--color-fg-muted)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-fg)]"
                  )}
                >
                  {dict.nav[item.key]}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-4">
            <select
              aria-label={dict.controls.languageLabel}
              value={locale}
              onChange={(e) => setLocale(e.target.value as "fr" | "en")}
              className="min-h-11 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 text-xs font-medium uppercase text-[var(--color-fg)]"
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc.toUpperCase()}
                </option>
              ))}
            </select>

            <select
              aria-label={dict.controls.currencyLabel}
              value={currency}
              onChange={(e) => setCurrency(e.target.value as "XAF" | "EUR" | "USD")}
              className="min-h-11 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 text-xs font-medium uppercase text-[var(--color-fg)]"
            >
              {SUPPORTED_CURRENCIES.map((cur) => (
                <option key={cur} value={cur}>
                  {cur}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setTheme(nextTheme[theme])}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] px-3 text-xs font-medium text-[var(--color-gold-text)]"
            >
              <ThemeIcon className="h-4 w-4" aria-hidden="true" />
              <span>{themeLabel}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
