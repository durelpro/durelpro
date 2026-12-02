"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useScroll, useSpring } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useAdaptiveMotion } from "@/lib/hooks/useAdaptiveMotion";
import { cn } from "@/lib/cn";

export const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

/** Ultra-thin shimmering gold scroll progress indicator pinned to the top edge */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-[var(--color-gold-deep)] via-[var(--color-gold-bright)] to-[var(--color-gold)]"
    />
  );
}

/** Graceful route entry animation that keeps navigation crisp on phones */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { lowPowerDevice } = useAdaptiveMotion();

  if (lowPowerDevice) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Scroll-triggered luxury section reveal */
export function LuxuryReveal({
  children,
  className,
  delay = 0,
  y = 22,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const { lowPowerDevice } = useAdaptiveMotion();

  if (lowPowerDevice) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.58, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Staggered container for grids & editorial lists */
export function StaggerContainer({
  children,
  className,
  stagger = 0.06,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const { lowPowerDevice } = useAdaptiveMotion();

  if (lowPowerDevice) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { lowPowerDevice } = useAdaptiveMotion();

  if (lowPowerDevice) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.5, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Infinite editorial couture marquee ribbon */
export function LuxuryMarquee({
  items,
  className,
}: {
  items: readonly string[];
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden border-y border-[var(--color-gold-border)]/45 bg-[var(--color-bg-subtle)]/85 py-3 select-none",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[var(--color-bg)] to-transparent sm:w-20" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[var(--color-bg)] to-transparent sm:w-20" />

      <div className="flex w-max animate-zapata-marquee items-center gap-8">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center gap-8">
            {items.map((label, idx) => (
              <span
                key={`${dup}-${idx}`}
                className="inline-flex items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--color-gold-text)]/90 sm:text-[11px]"
              >
                <span>{label}</span>
                <Sparkles className="h-3 w-3 text-[var(--color-gold)]/70" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Ambient studio glow orbs behind the hero */
export function GoldAmbientHalo() {
  const { lowPowerDevice } = useAdaptiveMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] overflow-hidden"
    >
      <motion.div
        animate={
          lowPowerDevice
            ? undefined
            : {
                scale: [1, 1.08, 1],
                opacity: [0.22, 0.34, 0.22],
                x: [0, 18, 0],
              }
        }
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 left-1/2 h-[380px] w-[540px] -translate-x-1/2 rounded-full blur-3xl sm:h-[460px] sm:w-[760px]"
        style={{
          background:
            "radial-gradient(circle, rgba(212,175,55,0.48) 0%, rgba(110,29,42,0.22) 52%, transparent 74%)",
        }}
      />
      <motion.div
        animate={
          lowPowerDevice
            ? undefined
            : {
                scale: [1.05, 0.96, 1.05],
                opacity: [0.12, 0.22, 0.12],
                y: [0, 20, 0],
              }
        }
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-24 -right-24 h-[260px] w-[260px] rounded-full blur-3xl sm:h-[360px] sm:w-[360px]"
        style={{
          background:
            "radial-gradient(circle, rgba(200,162,114,0.35) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}
