"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ZapataMonogram } from "@/components/brand/ZapataLogo";
import { LUXURY_EASE } from "@/components/motion/MotionPrimitives";
import { useAdaptiveMotion } from "@/lib/hooks/useAdaptiveMotion";

const SPLASH_KEY = "zapata-luxury-splash-v2";

/**
 * Haute-couture opening curtain played once per browser session.
 * Instant tap-to-skip, zero SEO impact, automatically bypassed on reducedMotion.
 */
export function ZapataSplashIntro() {
  const { reducedMotion } = useAdaptiveMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem(SPLASH_KEY)) return;
      window.sessionStorage.setItem(SPLASH_KEY, "1");
    } catch {
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1350);

    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          onClick={() => setVisible(false)}
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: "-100%",
            transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[80] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#070709] px-6 select-none"
        >
          {/* Ambient radial gold studio glow */}
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 0.4 }}
            transition={{ duration: 1.1, ease: LUXURY_EASE }}
            className="pointer-events-none absolute h-80 w-80 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(212,175,55,0.6) 0%, rgba(110,29,42,0.2) 55%, transparent 75%)",
            }}
          />

          {/* Orbital Ring + Golden Monogram */}
          <div className="relative flex items-center justify-center">
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.7, opacity: 0, rotate: -40 }}
              animate={{ scale: 1, opacity: 1, rotate: 90 }}
              transition={{ duration: 1.15, ease: LUXURY_EASE }}
              className="absolute h-28 w-28 rounded-full border border-[#D4AF37]/35 border-t-[#F8E39C]"
            />
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.25, opacity: [0, 0.45, 0] }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute h-24 w-24 rounded-full border border-[#D4AF37]/50"
            />
            <motion.div
              initial={{ scale: 0.75, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: LUXURY_EASE }}
            >
              <ZapataMonogram variant="gold" size={64} animated />
            </motion.div>
          </div>

          {/* Expanding Gold Hairline */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.2, ease: LUXURY_EASE }}
            className="mt-7 h-[1px] w-44 origin-center bg-gradient-to-r from-transparent via-[#EBD07A] to-transparent"
          />

          {/* Wordmark Reveal */}
          <div className="mt-4 overflow-hidden">
            <motion.p
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.25, ease: LUXURY_EASE }}
              className="font-display text-3xl font-semibold uppercase tracking-[0.42em] text-[#F7F3EB] pl-[0.42em] sm:text-4xl"
            >
              ZAPATA
            </motion.p>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.85, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45, ease: LUXURY_EASE }}
            className="mt-2 text-[10px] font-medium uppercase tracking-[0.34em] text-[#EBD07A]"
          >
            L&apos;Or dans la Nuit · Cameroun
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
