"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: LUXURY_EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Couture clip-masked line reveal for editorial headlines */
export function MaskedReveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const { lowPowerDevice } = useAdaptiveMotion();
  if (lowPowerDevice) {
    return <span className={cn("inline-block", className)}>{children}</span>;
  }

  return (
    <span className={cn("inline-block overflow-hidden align-bottom", className)}>
      <motion.span
        initial={{ y: "105%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.72, delay, ease: LUXURY_EASE }}
        className="inline-block"
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Scroll-triggered luxury section reveal */
export function LuxuryReveal({
  children,
  className,
  delay = 0,
  y = 24,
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
      transition={{ duration: 0.62, delay, ease: LUXURY_EASE }}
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
  stagger = 0.065,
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
      viewport={{ once: true, amount: 0.06 }}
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
        hidden: { opacity: 0, y: 22, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.52, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3D Perspective Tilt + Specular Gold Light Reflection Card.
 * Smooth GPU-composited spring physics on pointer devices, crisp tactile press on phones.
 */
export function TiltLuxuryCard({
  children,
  className,
  maxTilt = 6,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const { lowPowerDevice } = useAdaptiveMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const smoothX = useSpring(rawX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 220, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glareX = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(smoothY, [0, 1], ["0%", "100%"]);
  const glareBackground = useMotionTemplate`radial-gradient(280px circle at ${glareX} ${glareY}, rgba(248, 227, 156, 0.16), transparent 70%)`;

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (lowPowerDevice || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    rawX.set(Math.max(0, Math.min(1, x)));
    rawY.set(Math.max(0, Math.min(1, y)));
  }

  function handleMouseLeave() {
    rawX.set(0.5);
    rawY.set(0.5);
  }

  if (lowPowerDevice) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div style={{ perspective: 1000 }} className="h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={{ y: -5 }}
        whileTap={{ scale: 0.98 }}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        transition={{ duration: 0.25, ease: LUXURY_EASE }}
        className={cn("relative h-full", className)}
      >
        {children}
        {/* Specular gold glare layer */}
        <motion.div
          aria-hidden="true"
          style={{ background: glareBackground }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      </motion.div>
    </div>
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

const GOLD_MOTES = [
  { left: "8%", top: "78%", size: 3, delay: 0, duration: 8.5 },
  { left: "18%", top: "62%", size: 2, delay: 1.4, duration: 10 },
  { left: "29%", top: "84%", size: 3.5, delay: 0.6, duration: 9.2 },
  { left: "42%", top: "70%", size: 2, delay: 2.2, duration: 11 },
  { left: "56%", top: "80%", size: 3, delay: 0.9, duration: 8.8 },
  { left: "68%", top: "64%", size: 2.5, delay: 1.9, duration: 9.6 },
  { left: "79%", top: "82%", size: 3.5, delay: 0.3, duration: 10.5 },
  { left: "91%", top: "72%", size: 2, delay: 2.8, duration: 9 },
] as const;

/** Ambient studio glow orbs + rising warm gold dust particles */
export function GoldAmbientHalo() {
  const { lowPowerDevice } = useAdaptiveMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] overflow-hidden"
    >
      <motion.div
        animate={
          lowPowerDevice
            ? undefined
            : {
                scale: [1, 1.09, 1],
                opacity: [0.22, 0.36, 0.22],
                x: [0, 22, 0],
              }
        }
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 left-1/2 h-[380px] w-[540px] -translate-x-1/2 rounded-full blur-3xl sm:h-[460px] sm:w-[780px]"
        style={{
          background:
            "radial-gradient(circle, rgba(212,175,55,0.5) 0%, rgba(110,29,42,0.22) 52%, transparent 74%)",
        }}
      />
      <motion.div
        animate={
          lowPowerDevice
            ? undefined
            : {
                scale: [1.05, 0.95, 1.05],
                opacity: [0.12, 0.24, 0.12],
                y: [0, 24, 0],
              }
        }
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-28 -right-24 h-[260px] w-[260px] rounded-full blur-3xl sm:h-[360px] sm:w-[360px]"
        style={{
          background:
            "radial-gradient(circle, rgba(200,162,114,0.38) 0%, transparent 70%)",
        }}
      />

      {!lowPowerDevice &&
        GOLD_MOTES.map((mote, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 0 }}
            animate={{
              opacity: [0, 0.7, 0],
              y: [-10, -140],
              x: [0, i % 2 === 0 ? 14 : -14],
            }}
            transition={{
              duration: mote.duration,
              delay: mote.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              left: mote.left,
              top: mote.top,
              width: mote.size,
              height: mote.size,
            }}
            className="absolute rounded-full bg-[var(--color-gold-bright)] shadow-[0_0_8px_rgba(248,227,156,0.9)]"
          />
        ))}
    </div>
  );
}
