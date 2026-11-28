"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export type LogoVariant = "gold" | "white" | "black" | "monochrome";

interface ZapataMonogramProps {
  variant?: LogoVariant;
  size?: number;
  animated?: boolean;
  className?: string;
}

export function ZapataMonogram({
  variant = "gold",
  size = 40,
  animated = false,
  className,
}: ZapataMonogramProps) {
  const gradientId = `zapata-gold-${size}-${variant}`;

  const strokeColor =
    variant === "gold"
      ? "#D4AF37"
      : variant === "white"
        ? "#FFFFFF"
        : variant === "black"
          ? "#09090B"
          : "currentColor";

  const fillColor =
    variant === "gold"
      ? `url(#${gradientId})`
      : variant === "white"
        ? "#FFFFFF"
        : variant === "black"
          ? "#09090B"
          : "currentColor";

  const bgFill =
    variant === "gold"
      ? "#09090B"
      : variant === "black"
        ? "#F6F2EA"
        : "transparent";

  const diamondFill =
    variant === "black" ? "#F6F2EA" : variant === "monochrome" ? "var(--color-bg)" : "#09090B";

  const MotionPath = animated ? motion.path : "path";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {variant === "gold" && (
        <defs>
          <linearGradient
            id={gradientId}
            x1="10"
            y1="10"
            x2="54"
            y2="54"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F7E4A6" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9A7618" />
          </linearGradient>
        </defs>
      )}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill={bgFill}
        stroke={strokeColor}
        strokeOpacity={variant === "gold" ? 0.55 : 0.75}
        strokeWidth="1.5"
      />
      <MotionPath
        d="M17 17H47L43 24H27.5L46.5 41.5L47 47H17L21 40H36.5L17.5 22.5L17 17Z"
        fill={fillColor}
        {...(animated
          ? {
              initial: { opacity: 0, scale: 0.92 },
              animate: { opacity: 1, scale: 1 },
              transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
            }
          : {})}
      />
      <path d="M32 28.5L35.5 32L32 35.5L28.5 32L32 28.5Z" fill={diamondFill} />
    </svg>
  );
}

interface ZapataLogoProps {
  variant?: LogoVariant;
  animated?: boolean;
  showSubtitle?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ZapataLogo({
  variant = "gold",
  animated = false,
  showSubtitle = true,
  size = "md",
  className,
}: ZapataLogoProps) {
  const iconSize = size === "sm" ? 32 : size === "lg" ? 48 : 38;
  const wordmarkClass =
    size === "sm"
      ? "text-base tracking-[0.26em]"
      : size === "lg"
        ? "text-2xl tracking-[0.3em]"
        : "text-lg tracking-[0.28em]";

  const textColor =
    variant === "gold"
      ? "text-[var(--color-gold-text)]"
      : variant === "white"
        ? "text-white"
        : variant === "black"
          ? "text-[#09090B]"
          : "text-current";

  const subColor =
    variant === "gold"
      ? "text-[var(--color-camel)]"
      : variant === "white"
        ? "text-white/75"
        : variant === "black"
          ? "text-neutral-600"
          : "text-current opacity-70";

  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <ZapataMonogram variant={variant} size={iconSize} animated={animated} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display font-semibold uppercase", wordmarkClass, textColor)}>
          ZAPATA
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-1 text-[9px] font-medium uppercase tracking-[0.34em]",
              subColor
            )}
          >
            SHOP · CAMEROUN
          </span>
        )}
      </span>
    </span>
  );
}

/** Concept B preview (Sceau de l'Atelier) for Design System documentation */
export function LogoConceptBPreview({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      aria-label="Concept B — Le Sceau de l'Atelier"
      className={cn("h-16 w-16", className)}
    >
      <circle cx="40" cy="40" r="36" stroke="#D4AF37" strokeWidth="1.5" />
      <circle cx="40" cy="40" r="31" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1" />
      <text
        x="40"
        y="47"
        textAnchor="middle"
        fill="#E7C86E"
        fontFamily="Georgia, serif"
        fontSize="24"
        fontWeight="600"
        letterSpacing="2"
      >
        Z·S
      </text>
    </svg>
  );
}

/** Concept C preview (La Trame Dorée) for Design System documentation */
export function LogoConceptCPreview({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      aria-label="Concept C — La Trame Dorée"
      className={cn("h-16 w-16", className)}
    >
      <path d="M16 24H64L52 34H16V24Z" fill="#D4AF37" />
      <path d="M28 38H64V48H16L28 38Z" fill="#E7C86E" fillOpacity="0.85" />
      <path d="M16 52H64V58H16V52Z" fill="#C19A6B" />
    </svg>
  );
}
