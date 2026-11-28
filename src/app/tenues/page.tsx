import Link from "next/link";
import { getOutfitBuilderCatalog, OUTFIT_SLOTS } from "@/services/styling";
import { OutfitBuilderClient } from "@/components/experiences/OutfitBuilderClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Outfit Builder — Composer votre tenue | ZAPATA Shop",
  description:
    "Composez votre tenue complète (Haut, Bas, Chaussures, Accessoires, Parfums, Bijoux) avec vérification réelle des stocks et prix XAF.",
};

export default async function TenuesPage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const [{ ids }, items] = await Promise.all([
    searchParams,
    getOutfitBuilderCatalog(),
  ]);
  const initialSharedIds = ids
    ? ids
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-gold-text)]">
            Atelier Style ZAPATA
          </p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">
            Outfit Builder — Composez votre silhouette
          </h1>
          <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">
            Glissez-déposez ou sélectionnez des pièces réelles du catalogue ZAPATA pour
            composer une tenue complète, vérifier la disponibilité et commander en un clic.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs">
          <Link
            href="/styliste-ia"
            className="rounded-lg border border-[var(--color-gold)]/50 px-3 py-2 text-[var(--color-gold-text)] hover:bg-[var(--color-gold)]/10"
          >
            Essayer le Styliste IA →
          </Link>
          <Link
            href="/style-swipe"
            className="rounded-lg border border-[var(--color-border)] px-3 py-2 hover:border-[var(--color-gold)]"
          >
            Tinder du style →
          </Link>
        </div>
      </div>

      <OutfitBuilderClient
        slots={OUTFIT_SLOTS}
        items={items}
        initialSharedIds={initialSharedIds}
      />
    </div>
  );
}
