"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Coins,
  Globe,
  Heart,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  Wand2,
  X,
} from "lucide-react";
import { ZapataLogo } from "@/components/brand/ZapataLogo";
import { usePreferences } from "@/components/providers/AppProviders";
import { LUXURY_EASE } from "@/components/motion/MotionPrimitives";
import { SUPPORTED_CURRENCIES } from "@/lib/currency";
import { SUPPORTED_LOCALES } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import type { ThemeMode } from "@/lib/theme";

const NAV_ITEMS = [
  { href: "/", key: "home" as const },
  { href: "/catalogue", key: "catalogue" as const },
  { href: "/recherche", key: "search" as const },
  { href: "/collections", key: "collections" as const },
  { href: "/favoris", key: "wishlist" as const },
  { href: "/panier", key: "cart" as const },
  { href: "/compte", key: "account" as const },
];

const DRAWER_DISCOVERY_LINKS = [
  { href: "/nouveautes", labelFr: "Nouveautés", labelEn: "New Arrivals" },
  { href: "/tendances", labelFr: "Tendances", labelEn: "Trending" },
  { href: "/promotions", labelFr: "Offres & Ventes Privées", labelEn: "Private Sales" },
  { href: "/styliste-ia", labelFr: "Styliste IA ZAPATA", labelEn: "ZAPATA AI Stylist" },
  { href: "/style-swipe", labelFr: "Style Swipe", labelEn: "Style Swipe" },
  { href: "/tenues", labelFr: "Compositeur de Tenues", labelEn: "Outfit Builder" },
  { href: "/suivi", labelFr: "Suivi de Commande", labelEn: "Order Tracking" },
  { href: "/a-propos", labelFr: "La Maison ZAPATA", labelEn: "House of ZAPATA" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, setTheme, locale, setLocale, currency, setCurrency, dict } =
    usePreferences();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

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
    <>
      <header
        className={cn(
          "glass-luxury sticky top-0 z-40 border-b transition-all duration-300",
          scrolled
            ? "border-[var(--color-gold-border)]/45 shadow-[0_8px_32px_rgba(0,0,0,0.38)]"
            : "border-[var(--color-border)]"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-10">
          <Link
            href="/"
            aria-label="ZAPATA Shop — Accueil"
            className="rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-2"
          >
            <ZapataLogo variant="gold" size="sm" animated />
          </Link>

          {/* Desktop Navigation with Sliding Gold Pill */}
          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-0.5 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-lg px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] transition-colors lg:px-3.5",
                    active
                      ? "text-[var(--color-gold-text)]"
                      : "text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="pointer-events-none absolute inset-0 -z-10 rounded-lg border border-[var(--color-gold-border)]/65 bg-[var(--color-gold-soft)]"
                    />
                  )}
                  {dict.nav[item.key]}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Controls */}
          <div className="hidden items-center gap-2 md:flex">
            <div className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-2 py-1 transition-colors hover:border-[var(--color-gold-border)]">
              <Globe
                className="mr-1.5 h-3.5 w-3.5 text-[var(--color-gold-text)]"
                aria-hidden="true"
              />
              <label htmlFor="header-locale" className="sr-only">
                {dict.controls.languageLabel}
              </label>
              <select
                id="header-locale"
                value={locale}
                onChange={(e) => setLocale(e.target.value as "fr" | "en")}
                className="cursor-pointer bg-transparent text-xs font-medium uppercase text-[var(--color-fg)] focus:outline-none"
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <option
                    key={loc}
                    value={loc}
                    className="bg-[var(--color-surface)] text-[var(--color-fg)]"
                  >
                    {loc.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)]/80 px-2 py-1 transition-colors hover:border-[var(--color-gold-border)]">
              <Coins
                className="mr-1.5 h-3.5 w-3.5 text-[var(--color-gold-text)]"
                aria-hidden="true"
              />
              <label htmlFor="header-currency" className="sr-only">
                {dict.controls.currencyLabel}
              </label>
              <select
                id="header-currency"
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value as "XAF" | "EUR" | "USD")
                }
                className="cursor-pointer bg-transparent text-xs font-medium uppercase text-[var(--color-fg)] focus:outline-none"
              >
                {SUPPORTED_CURRENCIES.map((cur) => (
                  <option
                    key={cur}
                    value={cur}
                    className="bg-[var(--color-surface)] text-[var(--color-fg)]"
                  >
                    {cur}
                  </option>
                ))}
              </select>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setTheme(nextTheme[theme])}
              aria-label={`${dict.controls.themeLabel}: ${themeLabel}`}
              title={`${dict.controls.themeLabel}: ${themeLabel}`}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] px-3 text-xs font-medium text-[var(--color-gold-text)] transition-all hover:brightness-110"
            >
              <ThemeIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden lg:inline">{themeLabel}</span>
            </motion.button>
          </div>

          {/* Mobile Quick Actions (Sleek, Thumb-Friendly) */}
          <div className="flex items-center gap-1.5 md:hidden">
            <Link
              href="/recherche"
              aria-label={dict.nav.search}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/70 text-[var(--color-fg-muted)] active:scale-95 active:text-[var(--color-gold-text)]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/favoris"
              aria-label={dict.nav.wishlist}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]/70 text-[var(--color-fg-muted)] active:scale-95 active:text-[var(--color-gold-text)]"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
            </Link>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setTheme(nextTheme[theme])}
              aria-label={`${dict.controls.themeLabel}: ${themeLabel}`}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--color-gold-border)]/70 bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]"
            >
              <ThemeIcon className="h-4 w-4" aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.9 }}
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-fg)]"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Luxury Animated Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            {/* Frosted Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            {/* Drawer Panel */}
            <motion.aside
              id="mobile-navigation"
              aria-label="Navigation mobile"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.34, ease: LUXURY_EASE }}
              className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col border-l border-[var(--color-gold-border)]/50 bg-[var(--color-bg)] shadow-[var(--shadow-elevated)]"
            >
              <div className="flex h-16 items-center justify-between border-b border-[var(--color-border)] px-5">
                <ZapataLogo variant="gold" size="sm" showSubtitle={false} />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label={dict.nav.closeMenu}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[var(--color-border)] text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5">
                {/* Main Nav */}
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-camel)]">
                  {locale === "fr" ? "Navigation" : "Navigation"}
                </p>
                <nav className="flex flex-col gap-1">
                  {NAV_ITEMS.map((item, idx) => {
                    const active = pathname === item.href;
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: 16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.04 * idx, duration: 0.28 }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-11 items-center justify-between rounded-xl px-3.5 text-sm font-medium uppercase tracking-[0.14em] transition-colors",
                            active
                              ? "border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]"
                              : "text-[var(--color-fg)] hover:bg-[var(--color-surface)]"
                          )}
                        >
                          <span>{dict.nav[item.key]}</span>
                          <ChevronRight
                            className="h-4 w-4 opacity-50"
                            aria-hidden="true"
                          />
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Experiences & Universe */}
                <div className="mt-6 border-t border-[var(--color-border)] pt-5">
                  <p className="mb-2.5 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-gold-text)]">
                    <Wand2 className="h-3 w-3" aria-hidden="true" />
                    {locale === "fr" ? "Univers & Expériences" : "Universes & Experiences"}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {DRAWER_DISCOVERY_LINKS.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-11 items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs font-medium text-[var(--color-fg-muted)] transition-colors hover:border-[var(--color-gold-border)] hover:text-[var(--color-gold-text)]"
                      >
                        {locale === "fr" ? link.labelFr : link.labelEn}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Preferences Bar */}
              <div className="pb-safe border-t border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <div className="grid grid-cols-3 gap-2">
                  <select
                    aria-label={dict.controls.languageLabel}
                    value={locale}
                    onChange={(e) => setLocale(e.target.value as "fr" | "en")}
                    className="min-h-11 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-2.5 text-xs font-semibold uppercase text-[var(--color-fg)]"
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
                    onChange={(e) =>
                      setCurrency(e.target.value as "XAF" | "EUR" | "USD")
                    }
                    className="min-h-11 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-2.5 text-xs font-semibold uppercase text-[var(--color-fg)]"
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
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] px-2 text-xs font-semibold text-[var(--color-gold-text)]"
                  >
                    <ThemeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="truncate">{themeLabel}</span>
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
