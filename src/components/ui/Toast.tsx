"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { LUXURY_EASE } from "@/components/motion/MotionPrimitives";

export type ToastType = "info" | "success" | "warning" | "error";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type: ToastType;
}

interface ToastContextValue {
  notify: (toast: Omit<ToastItem, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Positioned cleanly below mobile header to avoid MobileBottomNav & Bot FAB */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed top-20 right-3 z-50 flex w-[calc(100%-1.5rem)] max-w-sm flex-col gap-2.5 sm:top-auto sm:right-5 sm:bottom-6"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const Icon =
              item.type === "success"
                ? CheckCircle2
                : item.type === "warning"
                  ? AlertTriangle
                  : item.type === "error"
                    ? XCircle
                    : Info;

            return (
              <motion.div
                key={item.id}
                role="status"
                initial={{ opacity: 0, y: -16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.28, ease: LUXURY_EASE }}
                className={cn(
                  "glass-luxury pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-[var(--shadow-elevated)]",
                  item.type === "success" && "border-[var(--color-emerald)]",
                  item.type === "warning" && "border-amber-500/60",
                  item.type === "error" && "border-[var(--color-danger)]",
                  item.type === "info" && "border-[var(--color-gold-border)]"
                )}
              >
                <Icon
                  className={cn(
                    "mt-0.5 h-4 w-4 shrink-0",
                    item.type === "success" && "text-[var(--color-emerald-text)]",
                    item.type === "warning" && "text-amber-400",
                    item.type === "error" && "text-[var(--color-danger-text)]",
                    item.type === "info" && "text-[var(--color-gold-text)]"
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[var(--color-fg)]">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="mt-0.5 text-xs text-[var(--color-fg-muted)]">
                      {item.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(item.id)}
                  aria-label="Fermer la notification"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
