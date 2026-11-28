import Link from "next/link";
import { AiStylistClient } from "@/components/experiences/AiStylistClient";

export const metadata = {
  title: "Styliste IA — Recommandations personnalisées | ZAPATA Shop",
  description:
    "Votre styliste IA ZAPATA compose des tenues sur-mesure à partir du vrai catalogue, des prix exacts XAF et des stocks disponibles.",
};

export default function StylisteIaPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-border)] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--color-gold-text)]">
            Intelligence Mode ZAPATA
          </p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">
            Styliste IA personnel
          </h1>
          <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">
            Indiquez votre occasion, votre signature et votre budget en XAF : le styliste
            compose uniquement avec des pièces réellement en stock et explique chaque choix.
          </p>
        </div>
        <Link
          href="/tenues"
          className="text-xs font-medium text-[var(--color-gold-text)] hover:underline"
        >
          Ouvrir l&apos;Outfit Builder →
        </Link>
      </div>

      <AiStylistClient />
    </div>
  );
}
