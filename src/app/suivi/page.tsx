import Link from "next/link";
import { auth } from "@/lib/auth";
import { getOrderTrackingDetails } from "@/services/delivery";
import { OrderTrackingView } from "@/components/tracking/OrderTrackingView";
import { Card, CardContent } from "@/components/ui/Card";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Suivi de commande — ZAPATA Shop",
  description:
    "Suivez l'avancement réel étape par étape de votre commande ZAPATA Shop et sa carte de livraison OpenStreetMap.",
};

export default async function SuiviPage({
  searchParams,
}: {
  searchParams: Promise<{ commande?: string }>;
}) {
  const { commande } = await searchParams;
  const orderNumber = commande?.trim().toUpperCase() ?? "";
  const session = await auth();
  const tracking = orderNumber
    ? await getOrderTrackingDetails(orderNumber, session?.user?.id ?? null)
    : null;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-gold-text)]">
          Logistique & Transparence
        </p>
        <h1 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl">
          Suivi de commande en temps réel
        </h1>
        <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">
          Entrez votre numéro de commande ZAPATA (ex.{" "}
          <span className="font-mono">ZPT-20261128-XXXXXX</span>) pour consulter son
          avancement réel et sa zone de livraison sur OpenStreetMap.
        </p>
      </div>

      <form
        action="/suivi"
        method="GET"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
      >
        <label htmlFor="commande-input" className="sr-only">
          Numéro de commande
        </label>
        <input
          id="commande-input"
          name="commande"
          type="text"
          defaultValue={orderNumber}
          placeholder="ZPT-YYYYMMDD-XXXXXX"
          required
          className="min-h-11 flex-1 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-4 font-mono text-sm uppercase text-[var(--color-fg)]"
        />
        <button
          type="submit"
          className="min-h-11 rounded-lg bg-[var(--color-gold)] px-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#0A0A0A] transition hover:opacity-90"
        >
          Suivre ma commande
        </button>
      </form>

      {orderNumber && !tracking && (
        <Card>
          <CardContent className="py-8 text-center text-sm text-[var(--color-fg-muted)]">
            Aucune commande trouvée pour le numéro{" "}
            <span className="font-mono font-semibold text-[var(--color-fg)]">
              {orderNumber}
            </span>
            . Vérifiez votre reçu ou{" "}
            <Link
              href="/compte"
              className="text-[var(--color-gold-text)] hover:underline"
            >
              consultez votre espace client
            </Link>
            .
          </CardContent>
        </Card>
      )}

      {tracking && <OrderTrackingView initialTracking={tracking} />}
    </div>
  );
}
