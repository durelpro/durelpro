import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getOrCreateLoyaltyDashboard } from "@/services/loyalty";
import { LoyaltyReferralClient } from "@/components/loyalty/LoyaltyReferralClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Fidélité & Parrainage — ZAPATA Shop",
  description:
    "Gagnez des points sur chaque achat confirmé, progressez de Bronze à Or, échangez vos points en remises XAF et parrainez vos proches.",
};

export default async function FidelitePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/connexion?callbackUrl=/fidelite");
  }

  const dashboard = await getOrCreateLoyaltyDashboard(session.user.id);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-gold-text)]">
            Cercle Privé ZAPATA
          </p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">
            Fidélité & Parrainage
          </h1>
          <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">
            Tous vos points, niveaux (Bronze, Argent, Or), bons d&apos;achat et
            récompenses parrainage sont calculés et sécurisés côté serveur.
          </p>
        </div>
        <Link
          href="/compte"
          className="text-xs font-medium text-[var(--color-gold-text)] hover:underline"
        >
          ← Retour à mon compte
        </Link>
      </div>

      <LoyaltyReferralClient initialData={dashboard} />
    </div>
  );
}
