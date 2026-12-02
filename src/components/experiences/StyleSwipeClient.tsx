"use client";

import * as React from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { ArrowUpRight, Heart, RotateCcw, Sparkles, X } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import type { StylingCatalogItem } from "@/services/styling";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { LUXURY_EASE } from "@/components/motion/MotionPrimitives";

interface StyleSwipeClientProps {
  initialDeck: StylingCatalogItem[];
}

export function StyleSwipeClient({ initialDeck }: StyleSwipeClientProps) {
  const [index, setIndex] = React.useState(0);
  const [exitDirection, setExitDirection] = React.useState<1 | -1>(1);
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
  const nextCard = initialDeck[index + 1] ?? null;

  // Real tactile Tinder-style drag physics + stamp indicators
  const dragX = useMotionValue(0);
  const cardRotate = useTransform(dragX, [-180, 0, 180], [-14, 0, 14]);
  const likeOpacity = useTransform(dragX, [25, 110], [0, 1]);
  const passOpacity = useTransform(dragX, [-110, -25], [1, 0]);

  async function decide(decision: "LIKE" | "PASS") {
    if (!current) return;
    setExitDirection(decision === "LIKE" ? 1 : -1);
    dragX.set(0);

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

  function handleDragEnd(_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x > 85 || info.velocity.x > 350) {
      void decide("LIKE");
    } else if (info.offset.x < -85 || info.velocity.x < -350) {
      void decide("PASS");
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
      <div className="mx-auto w-full max-w-[400px] space-y-4 lg:mx-0">
        <div className="flex items-center justify-between text-xs text-[var(--color-fg-muted)]">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={saveToWishlist}
              onChange={(e) => setSaveToWishlist(e.target.checked)}
              className="h-4 w-4 accent-[var(--color-gold)]"
            />
            Enregistrer mes « J&apos;aime »
          </label>
          <span className="rounded-full border border-[var(--color-gold-border)]/50 bg-[var(--color-gold-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--color-gold-text)]">
            {Math.min(index + 1, initialDeck.length)} / {initialDeck.length}
          </span>
        </div>

        {current ? (
          <div className="space-y-4">
            {/* Stacked 3D Swipe Deck */}
            <div className="relative aspect-[3/4] w-full">
              {nextCard && (
                <motion.div
                  key={`next-${nextCard.id}`}
                  aria-hidden="true"
                  initial={{ scale: 0.92, y: 14, opacity: 0.4 }}
                  animate={{ scale: 0.94, y: 10, opacity: 0.6 }}
                  transition={{ duration: 0.35, ease: LUXURY_EASE }}
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)]"
                >
                  {nextCard.imageUrl && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={nextCard.imageUrl}
                      alt=""
                      className="h-full w-full object-cover opacity-50"
                    />
                  )}
                </motion.div>
              )}

              <AnimatePresence mode="popLayout" custom={exitDirection}>
                <motion.div
                  key={current.id}
                  custom={exitDirection}
                  style={{ x: dragX, rotate: cardRotate }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.65}
                  onDragEnd={handleDragEnd}
                  initial={{ scale: 0.94, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{
                    x: exitDirection * 320,
                    rotate: exitDirection * 18,
                    opacity: 0,
                    transition: { duration: 0.32, ease: LUXURY_EASE },
                  }}
                  transition={{ duration: 0.36, ease: LUXURY_EASE }}
                  className="absolute inset-0 cursor-grab overflow-hidden rounded-3xl border border-[var(--color-gold-border)] bg-[var(--color-surface)] shadow-[var(--shadow-elevated)] active:cursor-grabbing"
                >
                  <div className="relative h-full w-full bg-[var(--color-surface-elevated)]">
                    {current.imageUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={current.imageUrl}
                        alt={current.name}
                        draggable={false}
                        className="h-full w-full object-cover select-none"
                      />
                    )}

                    {/* Velvet Bottom Gradient */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/35 to-transparent"
                    />

                    {/* Live Swipe Stamp Overlays */}
                    <motion.div
                      aria-hidden="true"
                      style={{ opacity: likeOpacity }}
                      className="pointer-events-none absolute top-14 left-5 -rotate-12 rounded-xl border-2 border-[var(--color-emerald-text)] bg-black/70 px-4 py-1.5 font-display text-xl font-bold uppercase tracking-widest text-[var(--color-emerald-text)] backdrop-blur-md"
                    >
                      Coup de cœur
                    </motion.div>
                    <motion.div
                      aria-hidden="true"
                      style={{ opacity: passOpacity }}
                      className="pointer-events-none absolute top-14 right-5 rotate-12 rounded-xl border-2 border-[var(--color-danger-text)] bg-black/70 px-4 py-1.5 font-display text-xl font-bold uppercase tracking-widest text-[var(--color-danger-text)] backdrop-blur-md"
                    >
                      Passer
                    </motion.div>

                    <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
                      <Badge variant="gold" className="backdrop-blur-md">
                        {current.brand}
                      </Badge>
                      {current.isAiGenerated && (
                        <Badge variant="illustrative" className="backdrop-blur-md">
                          Visuel illustratif
                        </Badge>
                      )}
                    </div>

                    {/* Product Info Overlay */}
                    <div className="absolute inset-x-0 bottom-0 space-y-2 p-5">
                      <div className="flex items-end justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/produit/${current.slug}`}
                            className="font-display text-2xl font-semibold leading-tight text-[#F7F3EB] hover:text-[var(--color-gold-bright)]"
                          >
                            {current.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-[#D6CEC0]">
                            {current.categoryNameFr} · {current.totalAvailableStock} en stock
                          </p>
                        </div>
                        <Link
                          href={`/produit/${current.slug}`}
                          aria-label={`Voir ${current.name}`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-gold-border)] bg-black/60 text-[var(--color-gold-bright)] backdrop-blur-md"
                        >
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                      <p className="tabular-nums text-lg font-semibold text-[var(--color-gold-bright)]">
                        {formatPrice(current.minPriceXaf, "XAF", "fr")}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Tactile Luxury Action Bar */}
            <div className="flex items-center justify-center gap-5 pt-1">
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.88 }}
                onClick={() => void decide("PASS")}
                aria-label="Passer"
                className="inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-danger-text)] shadow-[var(--shadow-card)] transition-colors hover:border-[var(--color-danger)]"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.88 }}
                onClick={resetDeck}
                aria-label="Recommencer"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.88 }}
                onClick={() => void decide("LIKE")}
                aria-label="J'aime"
                className="gold-shine-btn inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[var(--color-gold)] text-[#070709] shadow-[var(--shadow-gold-glow)]"
              >
                <Heart className="h-6 w-6 fill-current" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        ) : (
          <Card variant="luxury">
            <CardContent className="space-y-4 py-12 text-center">
              <p className="font-display text-2xl font-semibold text-[var(--color-fg)]">
                Vous avez parcouru toute la sélection !
              </p>
              <p className="text-xs text-[var(--color-fg-muted)]">
                {likedIds.length} coup(s) de cœur détecté(s).
              </p>
              <Button variant="primary" onClick={resetDeck}>
                <RotateCcw className="mr-1.5 h-4 w-4" /> Recommencer la découverte
              </Button>
            </CardContent>
          </Card>
        )}

        {statusMsg && (
          <p className="text-center text-xs text-[var(--color-gold-text)]" role="status">
            {statusMsg}
          </p>
        )}
      </div>

      <div className="space-y-6">
        <Card variant="luxury">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-4 w-4 text-[var(--color-gold-text)]" />
              Votre profil de style détecté
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {preferences.brands.length === 0 && preferences.colors.length === 0 ? (
                <span className="text-[var(--color-fg-muted)]">
                  Glissez vers la droite ou appuyez sur le cœur pour affiner vos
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
            <CardTitle className="text-lg">
              Recommandations sur-mesure ({recommendations.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recommendations.length === 0 ? (
              <p className="text-xs text-[var(--color-fg-muted)]">
                Vos recommandations personnalisées apparaîtront ici dès votre premier swipe.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {recommendations.map((rec) => (
                  <Link
                    key={rec.id}
                    href={`/produit/${rec.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 text-xs transition hover:border-[var(--color-gold)]"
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
                      <p className="truncate font-semibold text-[var(--color-fg)]">
                        {rec.name}
                      </p>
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
