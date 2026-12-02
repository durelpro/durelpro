"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Heart,
  HelpCircle,
  MessageCircle,
  Ruler,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  Tag,
  Truck,
  ZoomIn,
} from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { LUXURY_EASE } from "@/components/motion/MotionPrimitives";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { ProductCard } from "@/components/catalog/ProductCard";
import { formatPrice } from "@/lib/currency";
import type {
  ProductDetailData,
  ProductQuestionView,
  ProductReviewView,
} from "@/services/product-detail";
import type { PromotionEvaluationResult } from "@/services/promotions";

type DeliveryZone = "cm-major" | "cm-cemac" | "europe";

const DELIVERY_ESTIMATES: Record<
  DeliveryZone,
  { labelFr: string; labelEn: string; etaFr: string; etaEn: string }
> = {
  "cm-major": {
    labelFr: "Douala & Yaoundé",
    labelEn: "Douala & Yaoundé",
    etaFr: "24 h à 48 h ouvrées (coursier dédié)",
    etaEn: "24h – 48h business hours (dedicated courier)",
  },
  "cm-cemac": {
    labelFr: "Autres villes Cameroun & Afrique",
    labelEn: "Other Cameroon cities & Africa",
    etaFr: "2 à 5 jours ouvrés (transporteur suivi)",
    etaEn: "2 – 5 business days (tracked carrier)",
  },
  europe: {
    labelFr: "France & Europe",
    labelEn: "France & Europe",
    etaFr: "5 à 8 jours ouvrés (international suivi)",
    etaEn: "5 – 8 business days (tracked international)",
  },
};

export interface ProductDetailClientProps {
  product: ProductDetailData;
  initialWishlisted: boolean;
  isAuthenticated: boolean;
}

export function ProductDetailClient({
  product,
  initialWishlisted,
  isAuthenticated,
}: ProductDetailClientProps) {
  const { locale, currency } = usePreferences();
  const { notify } = useToast();

  // Group variants by color (CRITICAL REQUIREMENT: swatch, name, availability, associated images, sizes & per-size stock)
  const colorGroups = useMemo(() => {
    const map = new Map<
      string,
      {
        colorName: string;
        colorHex: string;
        variants: ProductDetailData["variants"][number][];
        totalAvailable: number;
      }
    >();

    for (const v of product.variants) {
      const existing = map.get(v.colorName);
      if (existing) {
        existing.variants.push(v);
        existing.totalAvailable += v.availableQuantity;
      } else {
        map.set(v.colorName, {
          colorName: v.colorName,
          colorHex: v.colorHex,
          variants: [v],
          totalAvailable: v.availableQuantity,
        });
      }
    }

    return Array.from(map.values());
  }, [product.variants]);

  const [selectedColor, setSelectedColor] = useState<string>(
    colorGroups[0]?.colorName ?? ""
  );

  const activeColorGroup = useMemo(
    () =>
      colorGroups.find((g) => g.colorName === selectedColor) ?? colorGroups[0],
    [colorGroups, selectedColor]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    activeColorGroup?.variants[0]?.id ?? product.variants[0]?.id ?? ""
  );

  const activeVariant = useMemo(
    () =>
      activeColorGroup?.variants.find((v) => v.id === selectedVariantId) ??
      activeColorGroup?.variants[0] ??
      product.variants[0],
    [activeColorGroup, selectedVariantId, product.variants]
  );

  // Images filtered/prioritized by selected color
  const colorMatchedImages = useMemo(() => {
    const matched = product.images.filter(
      (img) =>
        img.colorName &&
        img.colorName.toLowerCase() === selectedColor.toLowerCase()
    );
    return matched.length > 0 ? matched : product.images;
  }, [product.images, selectedColor]);

  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const activeImage = useMemo(() => {
    if (selectedImageId) {
      const found = colorMatchedImages.find((img) => img.id === selectedImageId);
      if (found) return found;
    }
    return colorMatchedImages[0] ?? product.images[0];
  }, [colorMatchedImages, product.images, selectedImageId]);

  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomedIn, setZoomedIn] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("cm-major");

  // Wishlist & Cart state (persisted in PostgreSQL)
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  // Server-evaluated promo code state
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoEval, setPromoEval] = useState<PromotionEvaluationResult | null>(
    product.activePromotion
  );

  // Reviews state
  const [reviews, setReviews] = useState<ProductReviewView[]>([
    ...product.reviews,
  ]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);

  // Q&A state
  const [questions, setQuestions] = useState<ProductQuestionView[]>([
    ...product.questions,
  ]);
  const [questionAuthor, setQuestionAuthor] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [questionBusy, setQuestionBusy] = useState(false);

  function handleSelectColor(colorName: string) {
    setSelectedColor(colorName);
    const nextGroup = colorGroups.find((g) => g.colorName === colorName);
    if (nextGroup?.variants[0]) {
      setSelectedVariantId(nextGroup.variants[0].id);
    }
    // Reset user-entered promo evaluation so stale discount is never displayed on a different variant price
    if (promoCodeInput.trim().length > 0) {
      setPromoEval(product.activePromotion);
    }
    // Automatically switch gallery to color-associated image
    const firstMatchingImage = product.images.find(
      (img) =>
        img.colorName && img.colorName.toLowerCase() === colorName.toLowerCase()
    );
    setSelectedImageId(firstMatchingImage?.id ?? null);
  }

  async function handleAddToCart() {
    if (!activeVariant) return;
    setAddingToCart(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId: activeVariant.id, quantity: 1 }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify({
          type: "warning",
          title: "Ajout au panier impossible",
          description: data.error ?? "Stock ou tarif indisponible.",
        });
        return;
      }
      notify({
        type: "success",
        title: "Ajouté au panier",
        description: `${product.name} (${selectedColor} · ${activeVariant.size})`,
      });
    } catch {
      notify({
        type: "error",
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur panier.",
      });
    } finally {
      setAddingToCart(false);
    }
  }

  const baseDisplayPrice =
    activeVariant && activeVariant.priceXaf > 0
      ? activeVariant.priceXaf
      : product.basePriceXaf ?? 0;

  const finalDisplayPrice =
    promoEval?.applied && baseDisplayPrice > 0
      ? promoEval.finalXaf
      : baseDisplayPrice;

  async function handleToggleWishlist() {
    if (!isAuthenticated) {
      notify({
        type: "info",
        title: "Connexion requise",
        description:
          "Connectez-vous pour enregistrer cette pièce dans vos favoris persistants.",
      });
      return;
    }

    setWishlistLoading(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id }),
      });
      const data = (await res.json()) as { wishlisted?: boolean; error?: string };
      if (!res.ok) {
        notify({
          type: "error",
          title: "Favoris",
          description: data.error ?? "Impossible de mettre à jour vos favoris.",
        });
        return;
      }
      setWishlisted(Boolean(data.wishlisted));
      notify({
        type: "success",
        title: data.wishlisted ? "Ajouté aux favoris" : "Retiré des favoris",
        description: product.name,
      });
    } catch {
      notify({
        type: "error",
        title: "Erreur réseau",
        description: "Impossible de joindre le serveur.",
      });
    } finally {
      setWishlistLoading(false);
    }
  }

  async function handleEvaluatePromo(e: React.FormEvent) {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;
    setPromoLoading(true);
    try {
      const res = await fetch("/api/promotions/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subtotalXaf: baseDisplayPrice,
          code: promoCodeInput.trim(),
          productId: product.id,
          categoryId: product.category.id,
        }),
      });
      const data = (await res.json()) as {
        evaluation?: PromotionEvaluationResult;
        error?: string;
      };
      if (!res.ok || !data.evaluation) {
        notify({
          type: "error",
          title: "Code promotionnel",
          description: data.error ?? "Impossible d'évaluer ce code.",
        });
        return;
      }
      setPromoEval(data.evaluation);
      notify({
        type: data.evaluation.applied ? "success" : "warning",
        title: data.evaluation.applied
          ? `Code ${data.evaluation.code ?? ""} appliqué`
          : "Code non applicable",
        description: data.evaluation.reason,
      });
    } catch {
      notify({
        type: "error",
        title: "Erreur réseau",
        description: "Vérification serveur indisponible.",
      });
    } finally {
      setPromoLoading(false);
    }
  }

  async function handleShare() {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareText = `${product.name} — ZAPATA Shop`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: product.name, text: shareText, url: shareUrl });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        notify({
          type: "success",
          title: "Lien copié",
          description: "Le lien de cette fiche produit a été copié.",
        });
      }
    } catch {
      // User cancelled share sheet
    }
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      notify({
        type: "info",
        title: "Connexion requise",
        description: "Connectez-vous pour publier un avis.",
      });
      return;
    }
    setReviewBusy(true);
    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(product.slug)}/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rating: reviewRating,
            title: reviewTitle || undefined,
            comment: reviewComment,
          }),
        }
      );
      const data = (await res.json()) as {
        review?: ProductReviewView;
        error?: string;
      };
      if (!res.ok || !data.review) {
        notify({
          type: "error",
          title: "Avis non enregistré",
          description: data.error ?? "Vérifiez votre saisie (10 caractères min.).",
        });
        return;
      }
      setReviews((prev) => [
        data.review!,
        ...prev.filter((r) => r.id !== data.review!.id),
      ]);
      setReviewTitle("");
      setReviewComment("");
      notify({
        type: "success",
        title: "Avis publié",
        description: "Merci pour votre retour sur cette pièce ZAPATA.",
      });
    } finally {
      setReviewBusy(false);
    }
  }

  async function handleSubmitQuestion(e: React.FormEvent) {
    e.preventDefault();
    setQuestionBusy(true);
    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(product.slug)}/questions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName: questionAuthor || undefined,
            question: questionText,
          }),
        }
      );
      const data = (await res.json()) as {
        question?: ProductQuestionView;
        error?: string;
      };
      if (!res.ok || !data.question) {
        notify({
          type: "error",
          title: "Question non envoyée",
          description: data.error ?? "Veuillez préciser votre question.",
        });
        return;
      }
      setQuestions((prev) => [data.question!, ...prev]);
      setQuestionText("");
      notify({
        type: "success",
        title: "Question publiée",
        description: "L'équipe ZAPATA Shop y répondra très prochainement.",
      });
    } finally {
      setQuestionBusy(false);
    }
  }

  const whatsappText = `Bonjour ZAPATA Shop, je m'intéresse à : ${product.name} | Couleur : ${selectedColor} | Taille : ${activeVariant?.size ?? "N/A"} | SKU : ${activeVariant?.sku ?? "N/A"}.`;
  const whatsappUrl = product.whatsappNumber
    ? `https://wa.me/${encodeURIComponent(product.whatsappNumber.replace(/[^\d]/g, ""))}?text=${encodeURIComponent(whatsappText)}`
    : null;

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        ).toFixed(1)
      : null;

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6 pb-20 sm:space-y-16 sm:px-6 sm:py-10 md:pb-10 lg:px-10">
      {/* Breadcrumb */}
      <nav aria-label="Fil d'Ariane" className="no-scrollbar flex items-center gap-2 overflow-x-auto whitespace-nowrap text-xs text-[var(--color-fg-muted)]">
        <Link href="/" className="hover:text-[var(--color-gold-text)]">
          Accueil
        </Link>
        <span>/</span>
        <Link href="/catalogue" className="hover:text-[var(--color-gold-text)]">
          Catalogue
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${product.category.slug}`}
          className="hover:text-[var(--color-gold-text)]"
        >
          {locale === "fr" ? product.category.nameFr : product.category.nameEn}
        </Link>
        <span>/</span>
        <span className="truncate text-[var(--color-fg)]">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Animated Zoomable Gallery */}
        <div className="space-y-3 sm:space-y-4 lg:col-span-6">
          <div
            className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-[var(--color-gold-border)]/80 bg-[var(--color-surface)] bg-cover bg-center shadow-[var(--shadow-elevated)] sm:aspect-[4/4] sm:rounded-2xl"
            style={
              activeImage?.lqipDataUri
                ? { backgroundImage: `url(${activeImage.lqipDataUri})` }
                : undefined
            }
          >
            <AnimatePresence mode="wait">
              {activeImage && (
                <motion.picture
                  key={activeImage.id}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.3, ease: LUXURY_EASE }}
                  className="block h-full w-full"
                >
                  {activeImage.avifUrl && (
                    <source srcSet={activeImage.avifUrl} type="image/avif" />
                  )}
                  <img
                    data-testid="active-product-image"
                    src={activeImage.url}
                    alt={activeImage.alt}
                    className="h-full w-full object-cover"
                  />
                </motion.picture>
              )}
            </AnimatePresence>

            <div className="absolute top-3 left-3 flex flex-wrap gap-2">
              {product.isAiGenerated ? (
                <Badge variant="illustrative" className="backdrop-blur-md">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Visuel illustratif
                </Badge>
              ) : (
                <Badge variant="success" className="backdrop-blur-md">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {locale === "fr" ? "Photo réelle" : "Real photo"}
                </Badge>
              )}
              {promoEval?.applied && (
                <Badge variant="promo">
                  -{formatPrice(promoEval.discountXaf, currency, locale)}
                </Badge>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setZoomedIn(false);
                setZoomOpen(true);
              }}
              aria-label="Agrandir l'image"
              className="absolute right-3 bottom-3 inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--color-gold-border)] bg-black/75 px-3 text-xs font-medium text-white backdrop-blur-md transition-transform hover:bg-black active:scale-95"
            >
              <ZoomIn className="h-4 w-4 text-[var(--color-gold)]" aria-hidden="true" />
              Zoom
            </button>
          </div>

          {/* Thumbnails — Horizontal swipeable on mobile */}
          {product.images.length > 1 && (
            <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible" role="group" aria-label="Miniatures galerie">
              {product.images.map((img) => {
                const isActive = activeImage?.id === img.id;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageId(img.id)}
                    aria-pressed={isActive}
                    className={`h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border transition-all sm:h-18 sm:w-18 ${
                      isActive
                        ? "border-[var(--color-gold)] ring-2 ring-[var(--color-gold)]"
                        : "border-[var(--color-border)] opacity-70 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.alt}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {activeImage?.qualityAlert && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>{activeImage.qualityAlert}</span>
            </div>
          )}
        </div>

        {/* Right: Commercial Details, Color/Size/Stock Matrix & Actions */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-camel)]">
                {product.brand}
              </span>
              {averageRating && (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--color-gold-text)]">
                  <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  {averageRating} ({reviews.length} avis)
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-semibold text-[var(--color-fg)] sm:text-4xl">
              {product.name}
            </h1>

            {/* Price & Server Promotion */}
            <div className="pt-2">
              {baseDisplayPrice > 0 ? (
                <div className="space-y-1">
                  <PriceDisplay
                    amountXaf={finalDisplayPrice}
                    originalAmountXaf={
                      promoEval?.applied
                        ? baseDisplayPrice
                        : product.compareAtPriceXaf ?? undefined
                    }
                    currency={currency}
                    locale={locale}
                    size="lg"
                  />
                  {product.isDemoData && (
                    <p className="text-[11px] uppercase tracking-wider text-[var(--color-fg-muted)]">
                      Tarif indicatif — pièce illustrative (isolée de la production)
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm font-medium text-[var(--color-gold-text)]">
                  Tarif FCFA à définir par le propriétaire (aucun prix fictif affiché)
                </p>
              )}
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--color-fg-muted)]">
            {locale === "fr" ? product.descriptionFr : product.descriptionEn}
          </p>

          {/* CRITICAL REQUIREMENT: Color Swatch Selector with Availability & Auto-Sync */}
          <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
                Couleur :{" "}
                <strong className="text-[var(--color-fg)]">{selectedColor}</strong>
              </span>
              {activeColorGroup && (
                <span className="text-xs text-[var(--color-fg-muted)]">
                  {activeColorGroup.totalAvailable > 0
                    ? `${activeColorGroup.totalAvailable} unité(s) en stock`
                    : "Stock en base : 0"}
                </span>
              )}
            </div>

            <div
              className="flex flex-wrap gap-2.5"
              role="group"
              aria-label="Sélection de couleur"
            >
              {colorGroups.map((group) => {
                const isSelected = group.colorName === selectedColor;
                return (
                  <button
                    key={group.colorName}
                    type="button"
                    onClick={() => handleSelectColor(group.colorName)}
                    aria-pressed={isSelected}
                    aria-label={`${group.colorName} (${group.totalAvailable > 0 ? `${group.totalAvailable} en stock` : "stock 0"})`}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]"
                        : "border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] text-[var(--color-fg-muted)] hover:border-[var(--color-gold-border)]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: group.colorHex }}
                    />
                    <span>{group.colorName}</span>
                  </button>
                );
              })}
            </div>

            {/* Sizes & Exact Per-Size Stock from PostgreSQL */}
            <div className="border-t border-[var(--color-border)] pt-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
                  Tailles / Pointures ({selectedColor})
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-gold-text)] hover:underline cursor-pointer"
                >
                  <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                  Guide des tailles
                </button>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Tailles disponibles pour la couleur sélectionnée"
              >
                {(activeColorGroup?.variants ?? []).map((variant) => {
                  const isSelected = activeVariant?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      aria-pressed={isSelected}
                      className={`min-h-11 rounded-lg border px-3.5 py-1.5 text-left text-xs transition-all cursor-pointer ${
                        isSelected
                          ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[#09090B] font-semibold"
                          : "border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] text-[var(--color-fg)] hover:border-[var(--color-gold-border)]"
                      }`}
                    >
                      <div>{variant.size}</div>
                      <div
                        className={`text-[10px] ${
                          isSelected
                            ? "text-[#09090B]/80"
                            : variant.availableQuantity > 0
                              ? "text-[var(--color-emerald-text)]"
                              : "text-[var(--color-fg-muted)]"
                        }`}
                      >
                        {variant.availableQuantity > 0
                          ? `Stock : ${variant.availableQuantity}`
                          : "Stock : 0"}
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeVariant && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-fg-muted)]">
                  <span>
                    SKU : <code className="font-mono text-[var(--color-fg)]">{activeVariant.sku}</code>
                  </span>
                  <span
                    className={
                      activeVariant.availableQuantity > 0
                        ? "font-medium text-[var(--color-emerald-text)]"
                        : "text-[var(--color-fg-muted)]"
                    }
                  >
                    {activeVariant.availableQuantity > 0
                      ? `Disponible (${activeVariant.availableQuantity} en stock réel)`
                      : "Stock réel en base : 0 (en attente de réassort / saisie propriétaire)"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Actions Row: Add to Cart, Wishlist, Share, WhatsApp */}
          <div className="space-y-3">
            <Button
              variant="primary"
              size="lg"
              onClick={() => void handleAddToCart()}
              isLoading={addingToCart}
              disabled={!activeVariant || activeVariant.availableQuantity <= 0 || baseDisplayPrice <= 0}
              className="w-full"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              {!activeVariant || activeVariant.availableQuantity <= 0 || baseDisplayPrice <= 0
                ? "Indisponible à l'ajout (stock ou tarif en attente)"
                : "Ajouter au panier"}
            </Button>

            <div className="flex flex-wrap gap-3">
              <Button
                variant={wishlisted ? "primary" : "outline"}
                onClick={() => void handleToggleWishlist()}
                isLoading={wishlistLoading}
                aria-pressed={wishlisted}
                className="flex-1"
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`}
                  aria-hidden="true"
                />
                {wishlisted ? "Dans vos favoris" : "Ajouter aux favoris"}
              </Button>

              <Button variant="secondary" onClick={() => void handleShare()}>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Partager
              </Button>

              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-emerald)] px-5 text-sm font-semibold text-white hover:brightness-110"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[var(--color-emerald)]/60 bg-[var(--color-emerald)]/15 px-5 text-sm font-medium text-[var(--color-emerald-text)] hover:bg-[var(--color-emerald)]/25"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Contacter la boutique
                </Link>
              )}
            </div>
          </div>

          {/* Server-Side Promo Code Evaluator */}
          {baseDisplayPrice > 0 && (
            <form
              onSubmit={handleEvaluatePromo}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
            >
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Code promotionnel (vérifié côté serveur)"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    placeholder="Ex. ZAPATA10"
                  />
                </div>
                <Button type="submit" variant="secondary" isLoading={promoLoading}>
                  <Tag className="h-4 w-4" aria-hidden="true" />
                  Appliquer
                </Button>
              </div>
              {promoEval && (
                <p
                  role="status"
                  className={`mt-2 text-xs ${
                    promoEval.applied
                      ? "text-[var(--color-emerald-text)]"
                      : "text-[var(--color-fg-muted)]"
                  }`}
                >
                  {promoEval.reason}
                </p>
              )}
            </form>
          )}

          {/* Delivery Estimator */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)]">
              <Truck className="h-4 w-4" aria-hidden="true" />
              Livraison estimée
            </div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(DELIVERY_ESTIMATES) as DeliveryZone[]).map((zone) => (
                <button
                  key={zone}
                  type="button"
                  onClick={() => setDeliveryZone(zone)}
                  aria-pressed={deliveryZone === zone}
                  className={`min-h-9 rounded-lg border px-3 text-xs cursor-pointer ${
                    deliveryZone === zone
                      ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]"
                      : "border-[var(--color-border)] text-[var(--color-fg-muted)]"
                  }`}
                >
                  {locale === "fr"
                    ? DELIVERY_ESTIMATES[zone].labelFr
                    : DELIVERY_ESTIMATES[zone].labelEn}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--color-fg)]">
              {locale === "fr"
                ? DELIVERY_ESTIMATES[deliveryZone].etaFr
                : DELIVERY_ESTIMATES[deliveryZone].etaEn}
            </p>
          </div>
        </div>
      </div>

      {/* Reviews & Q&A Section */}
      <section className="grid gap-8 lg:grid-cols-2">
        {/* Reviews */}
        <Card>
          <CardHeader>
            <CardTitle>Avis clients ({reviews.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {reviews.length === 0 ? (
              <p className="text-xs text-[var(--color-fg-muted)]">
                Aucun avis publié pour le moment. Soyez le premier à partager votre
                expérience.
              </p>
            ) : (
              <ul className="space-y-4">
                {reviews.map((rev) => (
                  <li
                    key={rev.id}
                    className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--color-fg)]">
                        {rev.authorName}
                      </span>
                      <span className="text-xs text-[var(--color-gold-text)]">
                        {"★".repeat(rev.rating)}
                        {"☆".repeat(5 - rev.rating)}
                      </span>
                    </div>
                    {rev.title && (
                      <p className="text-sm font-medium text-[var(--color-fg)]">
                        {rev.title}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed">{rev.comment}</p>
                    {rev.isVerifiedPurchase && (
                      <Badge variant="success">Achat vérifié</Badge>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={handleSubmitReview}
              className="space-y-3 border-t border-[var(--color-border)] pt-4"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)]">
                Laisser un avis
              </p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`${star} étoiles`}
                    aria-pressed={reviewRating === star}
                    className={`h-9 w-9 rounded-lg border text-sm cursor-pointer ${
                      star <= reviewRating
                        ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]"
                        : "border-[var(--color-border)] text-[var(--color-fg-muted)]"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <Input
                label="Titre (optionnel)"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="Ex. Confort exceptionnel"
              />
              <Textarea
                label="Votre avis"
                rows={3}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Qualité des matières, taille, finitions..."
              />
              <Button type="submit" variant="primary" size="sm" isLoading={reviewBusy}>
                Publier mon avis
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Questions / Réponses */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[var(--color-gold-text)]" aria-hidden="true" />
              <CardTitle>Questions & Réponses ({questions.length})</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {questions.length === 0 ? (
              <p className="text-xs text-[var(--color-fg-muted)]">
                Aucune question posée sur cette pièce. Posez une question sur la
                pointure, la matière ou la livraison.
              </p>
            ) : (
              <ul className="space-y-4">
                {questions.map((q) => (
                  <li
                    key={q.id}
                    className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 space-y-2"
                  >
                    <p className="text-xs font-semibold text-[var(--color-fg)]">
                      Q ({q.authorName}) : {q.question}
                    </p>
                    {q.answer ? (
                      <p className="border-l-2 border-[var(--color-gold)] pl-3 text-xs text-[var(--color-fg-muted)]">
                        <strong className="text-[var(--color-gold-text)]">
                          Réponse ZAPATA :
                        </strong>{" "}
                        {q.answer}
                      </p>
                    ) : (
                      <p className="text-[11px] italic text-[var(--color-fg-muted)]">
                        En attente de réponse de l&apos;équipe boutique.
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={handleSubmitQuestion}
              className="space-y-3 border-t border-[var(--color-border)] pt-4"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-gold-text)]">
                Poser une question
              </p>
              {!isAuthenticated && (
                <Input
                  label="Votre prénom ou nom"
                  required
                  value={questionAuthor}
                  onChange={(e) => setQuestionAuthor(e.target.value)}
                  placeholder="Ex. Samuel E."
                />
              )}
              <Textarea
                label="Votre question"
                rows={3}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Ex. Ce modèle taille-t-il normalement en 43 ?"
              />
              <Button type="submit" variant="secondary" size="sm" isLoading={questionBusy}>
                Envoyer la question
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      {/* Similar Products */}
      {product.similarProducts.length > 0 && (
        <section className="space-y-6">
          <div className="space-y-1">
            <Badge variant="gold">DANS LE MÊME UNIVERS</Badge>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
              Produits similaires
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {product.similarProducts.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Complete the Look */}
      {product.completeTheLook.length > 0 && (
        <section className="space-y-6">
          <div className="space-y-1">
            <Badge variant="gold">STYLISME ZAPATA</Badge>
            <h2 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
              Complète le look
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {product.completeTheLook.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Bottom Purchase Bar (above MobileBottomNav) */}
      <div className="glass-luxury fixed inset-x-0 bottom-[3.85rem] z-30 flex items-center justify-between gap-3 border-t border-[var(--color-gold-border)]/50 px-4 py-2.5 md:hidden">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-medium uppercase tracking-wider text-[var(--color-fg-muted)]">
            {selectedColor} {activeVariant ? `· ${activeVariant.size}` : ""}
          </p>
          <p className="tabular-nums text-sm font-semibold text-[var(--color-gold-text)]">
            {baseDisplayPrice > 0
              ? formatPrice(finalDisplayPrice, currency, locale)
              : locale === "fr"
                ? "Sur demande"
                : "On request"}
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => void handleAddToCart()}
          isLoading={addingToCart}
          disabled={!activeVariant || activeVariant.availableQuantity <= 0 || baseDisplayPrice <= 0}
          className="shrink-0 px-4"
        >
          <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
          {!activeVariant || activeVariant.availableQuantity <= 0 || baseDisplayPrice <= 0
            ? "Indisponible"
            : "Ajouter"}
        </Button>
      </div>

      {/* Zoom Lightbox Modal */}
      <Modal
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        title={product.name}
        description="Cliquez sur l'image pour basculer le zoom détaillé."
        className="max-w-3xl"
      >
        {activeImage && (
          <div className="overflow-auto rounded-xl border border-[var(--color-border)] bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage.url}
              alt={activeImage.alt}
              onClick={() => setZoomedIn((z) => !z)}
              className={`mx-auto cursor-zoom-in transition-transform duration-300 ${
                zoomedIn ? "scale-150 cursor-zoom-out" : "max-h-[65vh] object-contain"
              }`}
            />
          </div>
        )}
      </Modal>

      {/* Size Guide Modal (Shoes & Clothing) */}
      <Modal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        title="Guide des tailles ZAPATA"
        description={
          product.category.groupKey === "vetements"
            ? "Correspondances prêt-à-porter & tenues traditionnelles (cm)."
            : "Correspondances indicatives chaussures EU / US / UK / CM."
        }
      >
        <div className="space-y-4 text-xs text-[var(--color-fg-muted)]">
          {product.category.groupKey === "vetements" ? (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-gold-text)]">
                  <th className="py-2">Taille</th>
                  <th className="py-2">Poitrine</th>
                  <th className="py-2">Tour de taille</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                <tr><td className="py-1.5 text-[var(--color-fg)]">S</td><td>88–94 cm</td><td>74–80 cm</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">M</td><td>95–101 cm</td><td>81–87 cm</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">L</td><td>102–108 cm</td><td>88–94 cm</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">XL</td><td>109–116 cm</td><td>95–102 cm</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">XXL</td><td>117–124 cm</td><td>103–110 cm</td></tr>
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-gold-text)]">
                  <th className="py-2">EU</th>
                  <th className="py-2">US</th>
                  <th className="py-2">UK</th>
                  <th className="py-2">Pied (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                <tr><td className="py-1.5 text-[var(--color-fg)]">40</td><td>7</td><td>6.5</td><td>25.0</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">41</td><td>8</td><td>7</td><td>26.0</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">42</td><td>8.5</td><td>7.5</td><td>26.5</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">43</td><td>9.5</td><td>8.5</td><td>27.5</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">44</td><td>10</td><td>9</td><td>28.0</td></tr>
                <tr><td className="py-1.5 text-[var(--color-fg)]">45</td><td>11</td><td>10</td><td>29.0</td></tr>
              </tbody>
            </table>
          )}
          <Link
            href="/guide-des-tailles"
            className="inline-block font-medium text-[var(--color-gold-text)] hover:underline"
          >
            Ouvrir le guide complet chaussures & vêtements →
          </Link>
        </div>
      </Modal>
    </div>
  );
}
