import Link from "next/link";
import { auth } from "@/lib/auth";
import { listUserWishlist } from "@/services/wishlist";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  WishlistPageClient,
  type WishlistEntryView,
} from "@/components/wishlist/WishlistPageClient";

export const dynamic = "force-dynamic";

export default async function FavorisPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <Card variant="luxury" className="p-8 text-center">
          <Badge variant="gold" className="mb-3">
            FAVORIS PERSISTANTS
          </Badge>
          <h1 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
            Connectez-vous pour accéder à vos favoris
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[var(--color-fg-muted)]">
            Vos favoris ZAPATA Shop sont enregistrés dans votre compte PostgreSQL
            pour rester synchronisés entre mobile et ordinateur.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/connexion"
              className="inline-flex min-h-11 items-center rounded-lg bg-[var(--color-gold)] px-6 text-sm font-semibold text-[#09090B]"
            >
              Se connecter
            </Link>
            <Link
              href="/inscription"
              className="inline-flex min-h-11 items-center rounded-lg border border-[var(--color-gold-border)] px-6 text-sm font-medium text-[var(--color-gold-text)]"
            >
              Créer un compte
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const rawItems = await listUserWishlist(session.user.id);
  const items: WishlistEntryView[] = rawItems.map((entry) => ({
    id: entry.id,
    productId: entry.productId,
    slug: entry.product.slug,
    name: entry.product.name,
    brand: entry.product.brand,
    imageUrl: entry.product.images[0]?.url ?? null,
    isAiGenerated: entry.product.images.some((i) => i.isAiGenerated),
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <header className="space-y-3">
        <Badge variant="gold">MA SÉLECTION ZAPATA</Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)]">
          Mes Favoris ({items.length})
        </h1>
      </header>
      <WishlistPageClient initialItems={items} />
    </div>
  );
}
