"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function OrderDetailActions({
  orderNumber,
  canCancel,
}: {
  orderNumber: string;
  canCancel: boolean;
}) {
  const router = useRouter();
  const { notify } = useToast();
  const [cancelling, setCancelling] = useState(false);

  async function handleCancel() {
    setCancelling(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderNumber)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: "Annulation demandée par le client" }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify({
          type: "error",
          title: "Annulation impossible",
          description: data.error ?? "Cette commande ne peut plus être annulée.",
        });
        return;
      }
      notify({
        type: "info",
        title: "Commande annulée",
        description: "Le stock a été restitué automatiquement en base de données.",
      });
      router.refresh();
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={`/api/orders/${encodeURIComponent(orderNumber)}/invoice`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] px-4 text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)] hover:brightness-110"
      >
        <FileText className="h-4 w-4" aria-hidden="true" />
        Ouvrir la facture
      </a>

      {canCancel && (
        <Button
          variant="danger"
          size="md"
          onClick={() => void handleCancel()}
          isLoading={cancelling}
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
          Annuler la commande
        </Button>
      )}
    </div>
  );
}
