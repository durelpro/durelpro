import Link from "next/link";
import { Sparkles, Tag } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { formatPrice } from "@/lib/currency";

export const dynamic = "force-dynamic";

export default async function PromotionsPage() {
  let activePromotions: Array<{
    id: string;
    code: string | null;
    name: string;
    description: string | null;
    type: "PERCENTAGE" | "FIXED_XAF";
    value: number;
    minOrderXaf: number | null;
    maxUses: number | null;
    usedCount: number;
    endsAt: Date | null;
    product: { name: string } | null;
    category: { nameFr: string } | null;
  }> = [];
  let dbReachable = true;

  try {
    const now = new Date();
    activePromotions = await prisma.promotion.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        type: true,
        value: true,
        minOrderXaf: true,
        maxUses: true,
        usedCount: true,
        endsAt: true,
        product: { select: { name: true } },
        category: { select: { nameFr: true } },
      },
    });
  } catch {
    dbReachable = false;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 lg:px-10">
      <header className="max-w-3xl space-y-4">
        <Badge variant="promo">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          OFFRES & PROMOTIONS VÉRIFIÉES
        </Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          Promotions ZAPATA Shop
        </h1>
        <p className="text-sm leading-relaxed text-[var(--color-fg-muted)] sm:text-base">
          Toutes les remises et codes promotionnels affichés sur cette page sont
          lus directement depuis la base PostgreSQL et calculés exclusivement
          côté serveur (aucune remise fictive).
        </p>
      </header>

      {activePromotions.length === 0 ? (
        <Card variant="luxury" className="p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]">
            <Tag className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
            Aucune campagne promotionnelle active en ce moment
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-fg-muted)]">
            {dbReachable
              ? "La table Promotion est connectée et vérifiée. Dès qu'un code promo ou une vente privée est activé par l'administrateur (Phase 4 & 7), il apparaîtra ici automatiquement."
              : "La connexion base de données n'est pas active dans cet environnement de prévisualisation statique. Les promotions réelles s'affichent automatiquement dès que PostgreSQL est connecté."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/catalogue"
              className="inline-flex min-h-11 items-center rounded-lg bg-[var(--color-gold)] px-6 text-sm font-semibold text-[#09090B]"
            >
              Explorer le catalogue
            </Link>
            <Link
              href="/tendances"
              className="inline-flex min-h-11 items-center rounded-lg border border-[var(--color-gold-border)] px-6 text-sm font-medium text-[var(--color-gold-text)]"
            >
              Voir les tendances
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {activePromotions.map((promo) => (
            <Card key={promo.id} variant="luxury">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="promo">
                    {promo.type === "PERCENTAGE"
                      ? `-${promo.value}%`
                      : `-${formatPrice(promo.value, "XAF", "fr")}`}
                  </Badge>
                  {promo.code && (
                    <span className="rounded border border-[var(--color-gold-border)] bg-[var(--color-bg-subtle)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-gold-text)]">
                      {promo.code}
                    </span>
                  )}
                </div>
                <CardTitle className="mt-2">{promo.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {promo.description && <p>{promo.description}</p>}
                {promo.product && (
                  <p className="text-xs text-[var(--color-gold-text)]">
                    Applicable au produit : {promo.product.name}
                  </p>
                )}
                {promo.category && (
                  <p className="text-xs text-[var(--color-gold-text)]">
                    Applicable à la catégorie : {promo.category.nameFr}
                  </p>
                )}
                {promo.minOrderXaf !== null && (
                  <p className="text-xs text-[var(--color-fg-muted)]">
                    Commande minimale : {formatPrice(promo.minOrderXaf, "XAF", "fr")}
                  </p>
                )}
                {promo.maxUses !== null && (
                  <p className="text-xs text-[var(--color-fg-muted)]">
                    Utilisations restantes : {Math.max(0, promo.maxUses - promo.usedCount)} / {promo.maxUses}
                  </p>
                )}
                {promo.endsAt && (
                  <p className="text-xs text-[var(--color-fg-muted)]">
                    Valable jusqu&apos;au {promo.endsAt.toLocaleDateString("fr-FR")}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
