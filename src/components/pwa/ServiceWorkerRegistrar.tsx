"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw, X } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function ServiceWorkerRegistrar() {
  const { notify } = useToast();
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(
    null
  );
  const [dismissedInstall, setDismissedInstall] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      let refreshing = false;
      const handleControllerChange = () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      };

      navigator.serviceWorker.addEventListener(
        "controllerchange",
        handleControllerChange
      );

      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
          }

          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setWaitingWorker(newWorker);
                notify({
                  type: "info",
                  title: "Mise à jour ZAPATA Shop disponible",
                  description:
                    "Une nouvelle version est prête. Cliquez sur « Actualiser » pour l'appliquer.",
                });
              }
            });
          });
        })
        .catch(() => {
          // Non-blocking in restricted environments
        });

      return () => {
        window.removeEventListener(
          "beforeinstallprompt",
          handleBeforeInstallPrompt
        );
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          handleControllerChange
        );
      };
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
    };
  }, [notify]);

  async function handleInstall() {
    if (!installEvent) return;
    await installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    if (outcome === "accepted") {
      notify({
        type: "success",
        title: "ZAPATA Shop installé",
        description: "L'application est désormais accessible depuis votre écran d'accueil.",
      });
    }
    setInstallEvent(null);
  }

  function handleApplyUpdate() {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
    setWaitingWorker(null);
  }

  return (
    <>
      {waitingWorker && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-50 flex items-center gap-3 rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-surface-elevated)] px-4 py-3 text-xs shadow-[var(--shadow-elevated)]"
        >
          <span className="text-[var(--color-fg)]">
            Nouvelle version disponible
          </span>
          <button
            type="button"
            onClick={handleApplyUpdate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-gold)] px-3 py-1.5 font-semibold text-[#09090B] cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Actualiser
          </button>
        </div>
      )}

      {installEvent && !dismissedInstall && (
        <div
          role="region"
          aria-label="Installation de l'application ZAPATA Shop"
          className="fixed bottom-4 left-4 z-40 flex items-center gap-3 rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-surface-elevated)] px-4 py-3 text-xs shadow-[var(--shadow-elevated)]"
        >
          <span className="text-[var(--color-fg)]">
            Installer ZAPATA Shop sur cet appareil
          </span>
          <button
            type="button"
            onClick={() => void handleInstall()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-gold)] px-3 py-1.5 font-semibold text-[#09090B] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Installer
          </button>
          <button
            type="button"
            onClick={() => setDismissedInstall(true)}
            aria-label="Ignorer l'installation"
            className="inline-flex h-7 w-7 items-center justify-center rounded text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
