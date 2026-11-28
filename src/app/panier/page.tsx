"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ZapataLoader } from "@/components/ui/Loader";
import { useToast } from "@/components/ui/Toast";
import { formatPrice } from "@/lib/currency";
import type { CartSummary } from "@/services/cart";
import { SHIPPING_OPTIONS } from "@/services/shipping";
import type { ShippingMethodCode } from "@/lib/validation/phase5";

export default function PanierPage() {
  const { currency, locale } = usePreferences();
  const { notify } = useToast();
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyVariantId, setBusyVariantId] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethodCode>("CAMEROON_MAJOR");

  const fetchCart = useCallback(
    async (opts?: { code?: string; shipping?: ShippingMethodCode }) => {
      const params = new URLSearchParams();
      const code = opts?.code ?? promoCode;
      const ship = opts?.shipping ?? shippingMethod;
      if (code.trim()) params.set("promoCode", code.trim());
      params.set("shippingMethod", ship);

      const res = await fetch(`/api/cart?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { cart: CartSummary };
        setCart(data.cart);
      }
      setLoading(false);
    },
    [promoCode, shippingMethod]
  );

  useEffect(() => {
    void fetchCart();
  }, [fetchCart]);

  async function handleUpdateQty(variantId: string, nextQty: number) {
    setBusyVariantId(variantId);
    try {
      const res = await fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId, quantity: nextQty }),
      });
      const data = (await res.json()) as { cart?: CartSummary; error?: string };
      if (!res.ok) {
        notify({
          type: "warning",
          title: "Stock insuffisant",
          description: data.error ?? "Quantité non disponible.",
        });
        return;
      }
      await fetchCart();
    } finally {
      setBusyVariantId(null);
    }
  }

  async function handleRemove(variantId: string) {
    setBusyVariantId(variantId);
    try {
      await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantId }),
      });
      await fetchCart();
    } finally {
      setBusyVariantId(null);
    }
  }

  async function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    await fetchCart({ code: promoCode });
  }

  if (loading) {
    return <ZapataLoader label="Chargement de votre panier…" />;
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <header className="space-y-2">
        <Badge variant="gold">PANIER PERSISTANT · CALCUL SERVEUR</Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)]">
          Votre Panier ({cart?.itemCount ?? 0})
        </h1>
      </header>

      {isEmpty ? (
        <Card variant="luxury" className="p-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
            Votre panier est actuellement vide
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-fg-muted)]">
            Parcourez notre sélection et ajoutez vos pièces disponibles en stock
            pour préparer votre commande.
          </p>
          <div className="mt-6">
            <Link
              href="/catalogue"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--color-gold)] px-6 text-sm font-semibold text-[#09090B]"
            >
              Découvrir le catalogue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-8">
            {cart.items.map((item) => (
              <Card key={item.id} variant="elevated" className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {item.imageUrl && (
                  <Link
                    href={`/produit/${item.productSlug}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                )}

                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-camel)]">
                    {item.brand}
                  </p>
                  <Link
                    href={`/produit/${item.productSlug}`}
                    className="font-display text-lg font-semibold text-[var(--color-fg)] hover:text-[var(--color-gold-text)]"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-[var(--color-fg-muted)]">
                    {item.colorName} · Taille {item.size} · SKU{" "}
                    <code className="font-mono">{item.sku}</code>
                  </p>
                  <p className="text-xs text-[var(--color-emerald-text)]">
                    Stock réel vérifié : {item.availableStock}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="tabular-nums text-base font-semibold text-[var(--color-gold-text)]">
                    {formatPrice(item.lineTotalXaf, currency, locale)}
                  </p>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyVariantId === item.variantId}
                      onClick={() =>
                        void handleUpdateQty(item.variantId, item.quantity - 1)
                      }
                      aria-label="Diminuer la quantité"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border-strong)] text-[var(--color-fg)] hover:border-[var(--color-gold-border)] cursor-pointer disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-8 text-center font-mono text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={
                        busyVariantId === item.variantId ||
                        item.quantity >= item.availableStock
                      }
                      onClick={() =>
                        void handleUpdateQty(item.variantId, item.quantity + 1)
                      }
                      aria-label="Augmenter la quantité"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border-strong)] text-[var(--color-fg)] hover:border-[var(--color-gold-border)] cursor-pointer disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={busyVariantId === item.variantId}
                      onClick={() => void handleRemove(item.variantId)}
                      aria-label={`Supprimer ${item.productName}`}
                      className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-fg-muted)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger-text)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Server Summary Card */}
          <div className="lg:col-span-4">
            <Card variant="luxury" className="sticky top-24 space-y-5">
              <CardHeader className="mb-0">
                <CardTitle>Récapitulatif serveur</CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <form onSubmit={handleApplyPromo} className="flex items-end gap-2">
                  <div className="flex-1">
                    <Input
                      label="Code promo"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Ex. ZAPATA15"
                    />
                  </div>
                  <Button type="submit" variant="secondary" size="md">
                    <Tag className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </form>
                {cart.promotion && (
                  <p className="text-xs text-[var(--color-gold-text)]">
                    {cart.promotion.reason}
                  </p>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="cart-shipping-method"
                    className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--color-fg-muted)]"
                  >
                    Estimation livraison
                  </label>
                  <select
                    id="cart-shipping-method"
                    value={shippingMethod}
                    onChange={(e) => {
                      const next = e.target.value as ShippingMethodCode;
                      setShippingMethod(next);
                      void fetchCart({ shipping: next });
                    }}
                    className="min-h-11 w-full rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 text-xs text-[var(--color-fg)]"
                  >
                    {Object.values(SHIPPING_OPTIONS).map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.labelFr} ({formatPrice(opt.feeXaf, currency, locale)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 border-t border-[var(--color-border)] pt-4 text-sm">
                  <div className="flex justify-between">
                    <span>Sous-total</span>
                    <span className="tabular-nums text-[var(--color-fg)]">
                      {formatPrice(cart.subtotalXaf, currency, locale)}
                    </span>
                  </div>
                  {cart.discountXaf > 0 && (
                    <div className="flex justify-between text-[var(--color-emerald-text)]">
                      <span>Remise serveur</span>
                      <span className="tabular-nums">
                        -{formatPrice(cart.discountXaf, currency, locale)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Livraison</span>
                    <span className="tabular-nums text-[var(--color-fg)]">
                      {formatPrice(cart.shippingXaf, currency, locale)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold text-[var(--color-fg)]">
                    <span>Total TTC</span>
                    <span className="tabular-nums text-[var(--color-gold-text)]">
                      {formatPrice(cart.totalXaf, currency, locale)}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/checkout?shipping=${shippingMethod}${promoCode ? `&promo=${encodeURIComponent(promoCode)}` : ""}`}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-gold)] px-6 text-sm font-semibold uppercase tracking-wider text-[#09090B] shadow-[var(--shadow-gold-glow)] hover:brightness-110"
                >
                  Passer la commande
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
