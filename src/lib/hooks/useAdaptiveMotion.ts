"use client";

import { useEffect, useState } from "react";

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * Detects whether animations/parallax should gracefully degrade:
 * - OS `prefers-reduced-motion: reduce`
 * - Data-saver mode (`navigator.connection.saveData`) or 2G network
 * - Entry-level hardware (`hardwareConcurrency <= 2` or `deviceMemory <= 2`)
 */
export function useAdaptiveMotion(): {
  reducedMotion: boolean;
  lowPowerDevice: boolean;
} {
  const [state, setState] = useState({
    reducedMotion: false,
    lowPowerDevice: false,
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const nav = navigator as Navigator & {
      connection?: NetworkInformationLike;
      deviceMemory?: number;
    };

    const compute = () => {
      const reduced = Boolean(mediaQuery?.matches);
      const saveData = Boolean(nav.connection?.saveData);
      const slowNet =
        nav.connection?.effectiveType === "slow-2g" ||
        nav.connection?.effectiveType === "2g";
      const lowCores =
        typeof nav.hardwareConcurrency === "number" &&
        nav.hardwareConcurrency > 0 &&
        nav.hardwareConcurrency <= 2;
      const lowMem =
        typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2;

      setState({
        reducedMotion: reduced,
        lowPowerDevice: reduced || saveData || slowNet || lowCores || lowMem,
      });
    };

    compute();
    mediaQuery?.addEventListener?.("change", compute);
    return () => mediaQuery?.removeEventListener?.("change", compute);
  }, []);

  return state;
}
