"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  LayoutGrid,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { cn } from "@/lib/cn";

const MOBILE_TABS = [
  { href: "/", key: "home" as const, icon: Home },
  { href: "/catalogue", key: "catalogue" as const, icon: LayoutGrid },
  { href: "/recherche", key: "search" as const, icon: Search },
  { href: "/panier", key: "cart" as const, icon: ShoppingBag },
  { href: "/compte", key: "account" as const, icon: User },
] as const;

export function MobileBottomNav() {
  const pathname = usePathname();
  const { dict } = usePreferences();

  // Hide on admin/courier dashboards so dedicated workspaces keep full vertical height
  if (pathname.startsWith("/admin") || pathname.startsWith("/livreur")) {
    return null;
  }

  return (
    <nav
      aria-label="Navigation rapide mobile"
      className="glass-luxury pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-gold-border)]/45 shadow-[0_-10px_34px_rgba(0,0,0,0.45)] md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1.5 pt-1.5 pb-1">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname === tab.href || pathname.startsWith(`${tab.href}/`);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 transition-colors",
                active
                  ? "text-[var(--color-gold-text)]"
                  : "text-[var(--color-fg-muted)] active:text-[var(--color-fg)]"
              )}
            >
              {active && (
                <motion.span
                  layoutId="mobile-bottom-nav-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="pointer-events-none absolute inset-x-1.5 inset-y-0.5 -z-10 rounded-xl border border-[var(--color-gold-border)]/70 bg-[var(--color-gold-soft)] shadow-[0_0_16px_rgba(212,175,55,0.16)]"
                />
              )}
              <motion.span
                whileTap={{ scale: 0.86 }}
                className="flex items-center justify-center"
              >
                <Icon
                  className={cn(
                    "h-[19px] w-[19px] transition-transform duration-200",
                    active && "scale-105 stroke-[2.2]"
                  )}
                  aria-hidden="true"
                />
              </motion.span>
              <span
                className={cn(
                  "text-[10px] tracking-wide",
                  active ? "font-semibold" : "font-medium"
                )}
              >
                {dict.nav[tab.key]}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
