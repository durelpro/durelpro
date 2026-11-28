import Link from "next/link";
import { getOutfitBuilderCatalog } from "@/services/styling";
import { StyleSwipeClient } from "@/components/experiences/StyleSwipeClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tinder du style — Découverte par swipe | ZAPATA Shop",
  description:
    "Découvrez votre signature vestimentaire en swipant le vrai catalogue ZAPATA, sauvegardez vos coups de cœur et recevez des recommandations sur-mesure.",
};

export default async function StyleSwipePage() {
  const catalog = await getOutfitBuilderCatalog();
  const inStockDeck = catalog.filter((item) => item.totalAvailableStock > 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-gold-text)]">
            Découverte Interactive
          </p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">
            Tinder du style ZAPATA
          </h1>
          <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">
            Glissez à droite pour aimer (et enregistrer dans vos favoris), à gauche pour
            passer : nos recommandations s&apos;adaptent instantanément à votre goût.
          </p>
        </div>
        <Link
          href="/styliste-ia"
          className="text-xs font-medium text-[var(--color-gold-text)] hover:underline"
        >
          Demander au Styliste IA →
        </Link>
      </div>

      <StyleSwipeClient initialDeck={inStockDeck} />
    </div>
  );
}
