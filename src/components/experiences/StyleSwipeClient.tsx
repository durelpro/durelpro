"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, RotateCcw, Sparkles, X } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import type { StylingCatalogItem } from "@/services/styling";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

interface StyleSwipeClientProps {
  initialDeck: StylingCatalogItem[];
}

export function StyleSwipeClient({ initialDeck }: StyleSwipeClientProps) {
  const [index, setIndex] = React.useState(0);
  const [likedIds, setLikedIds] = React.useState<string[]>([]);
  const [passedIds, setPassedIds] = React.useState<string[]>([]);
  const [recommendations, setRecommendations] = React.useState<StylingCatalogItem[]>([]);
  const [preferences, setPreferences] = React.useState<{
    brands: string[];
    categories: string[];
    colors: string[];
  }>({ brands: [], categories: [], colors: [] });
  const [saveToWishlist, setSaveToWishlist] = React.useState(true);
  const [statusMsg, setStatusMsg] = React.useState<string | null>(null);

  const current = initialDeck[index] ?? null;

  async function decide(decision: "LIKE" | "PASS") {
    if (!current) return;
    const nextLiked =
      decision === "LIKE" ? [...likedIds, current.id] : likedIds;
    const nextPassed =
      decision === "PASS" ? [...passedIds, current.id] : passedIds;

    setLikedIds(nextLiked);
    setPassedIds(nextPassed);
    setIndex((prev) => prev + 1);

    try {
      const res = await fetch("/api/experiences/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: current.id,
          decision,
          likedProductIds: nextLiked,
          passedProductIds: nextPassed,
          saveToWishlist,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          savedToWishlist?: boolean;
          inferredPreferences?: {
            brands: string[];
            categories: string[];
            colors: string[];
          };
          recommendations?: StylingCatalogItem[];
        };
        if (data.inferredPreferences) setPreferences(data.inferredPreferences);
        if (data.recommendations) setRecommendations(data.recommendations);
        if (decision === "LIKE" && data.savedToWishlist) {
          setStatusMsg(`« ${current.name} » ajouté à vos favoris !`);
        }
      }
    } catch {
      // Silencieux en cas de micro-coupure réseau
    }
  }

  function resetDeck() {
    setIndex(0);
    setLikedIds([]);
    setPassedIds([]);
    setRecommendations([]);
    setPreferences({ brands: [], categories: [], colors: [] });
    setStatusMsg(null);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-[var(--color-fg-muted)]">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={saveToWishlist}
              onChange={(e) => setSaveToWishlist(e.target.checked)}
            />
            Enregistrer mes « J&apos;aime » dans les favoris
          </label>
          <span>
            {Math.min(index + 1, initialDeck.length)} / {initialDeck.length}
          </span>
        </div>

        {current ? (
          <motion.div
            key={current.id}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (info.offset.x > 90) void decide("LIKE");
              else if (info.offset.x < -90) void decide("PASS");
            }}
            className="cursor-grab overflow-hidden rounded-3xl border border-[var(--color-gold)]/30 bg-[var(--color-surface)] shadow-2xl active:cursor-grabbing"
          >
            <div className="relative aspect-[4/4] bg-[var(--color-surface-elevated)]">
              {current.imageUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={current.imageUrl}
                  alt={current.name}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                <Badge variant="gold">{current.brand}</Badge>
                {current.isAiGenerated && (
                  <Badge variant="illustrative">Visuel illustratif</Badge>
                )}
              </div>
            </div>
            <div className="space-y-3 p-5">
              <div>
                <Link
                  href={`/produit/${current.slug}`}
                  className="font-display text-xl font-semibold hover:text-[var(--color-gold-text)]"
                >
                  {current.name}
                </Link>
                <p className="text-xs text-[var(--color-fg-muted)]">
                  {current.categoryNameFr} · {current.totalAvailableStock} en stock
                </p>
              </div>
              <p className="tabular-nums text-lg font-semibold text-[var(--color-gold-text)]">
                {formatPrice(current.minPriceXaf, "XAF", "fr")}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button variant="secondary" onClick={() => void decide("PASS")}>
                  <X className="mr-1.5 h-4 w-4" /> Passer
                </Button>
                <Button onClick={() => void decide("LIKE")}>
                  <Heart className="mr-1.5 h-4 w-4" /> J&apos;aime
                </Button>
              </div>
            </div>
          </motion.div>
        ) : (
          <Card>
            <CardContent className="space-y-4 py-12 text-center">
              <p className="font-display text-xl">Vous avez parcouru toute la sélection !</p>
              <p className="text-xs text-[var(--color-fg-muted)]">
                {likedIds.length} coup(s) de cœur détecté(s).
              </p>
              <Button variant="secondary" onClick={resetDeck}>
                <RotateCcw className="mr-1.5 h-4 w-4" /> Recommencer la découverte
              </Button>
            </CardContent>
          </Card>
        )}

        {statusMsg && (
          <p className="text-xs text-[var(--color-gold-text)]" role="status">
            {statusMsg}
          </p>
        )}
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-[var(--color-gold-text)]" />
              Votre profil de style détecté
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {preferences.brands.length === 0 && preferences.colors.length === 0 ? (
                <span className="text-[var(--color-fg-muted)]">
                  Glissez ou cliquez « J&apos;aime » sur quelques pièces pour affiner vos
                  recommandations en temps réel.
                </span>
              ) : (
                <>
                  {preferences.brands.map((b) => (
                    <Badge key={b} variant="gold">
                      Marque : {b}
                    </Badge>
                  ))}
                  {preferences.colors.map((c) => (
                    <Badge key={c} variant="neutral">
                      Couleur : {c}
                    </Badge>
                  ))}
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-base">
              Recommandations sur-mesure ({recommendations.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recommendations.length === 0 ? (
              <p className="text-xs text-[var(--color-fg-muted)]">
                Vos recommandations personnalisées issues du stock réel apparaîtront ici dès
                votre premier swipe.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {recommendations.map((rec) => (
                  <Link
                    key={rec.id}
                    href={`/produit/${rec.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] p-2.5 text-xs transition hover:border-[var(--color-gold)]"
                  >
                    {rec.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={rec.imageUrl}
                        alt={rec.name}
                        className="h-14 w-14 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{rec.name}</p>
                      <p className="tabular-nums text-[var(--color-gold-text)]">
                        {formatPrice(rec.minPriceXaf, "XAF", "fr")}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
