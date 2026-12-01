"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { ZapataLoader } from "@/components/ui/Loader";
import { useToast } from "@/components/ui/Toast";
import { LocationPickerMap } from "@/components/maps/LocationPickerMap";
import { formatPrice } from "@/lib/currency";
import type { CartSummary } from "@/services/cart";
import { SHIPPING_OPTIONS } from "@/services/shipping";
import type {
  PaymentProviderCode,
  ShippingMethodCode,
} from "@/lib/validation/phase5";

interface PaymentMethodView {
  provider: PaymentProviderCode;
  labelFr: string;
  descriptionFr: string;
  enabled: boolean;
  credentialsReady: boolean;
  liveReady: boolean;
  mode: "SANDBOX" | "PRODUCTION";
}

const STEPS = [
  { id: 1, label: "1. Client" },
  { id: 2, label: "2. Adresse" },
  { id: 3, label: "3. Livraison" },
  { id: 4, label: "4. Paiement" },
  { id: 5, label: "5. Récapitulatif" },
  { id: 6, label: "6. Confirmation" },
  { id: 7, label: "7. Commande" },
] as const;

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currency, locale } = usePreferences();
  const { notify } = useToast();

  const initialShipping =
    (searchParams.get("shipping") as ShippingMethodCode | null) ??
    "CAMEROON_MAJOR";
  const initialPromo = searchParams.get("promo") ?? "";

  const [step, setStep] = useState<number>(1);
  const [cart, setCart] = useState<CartSummary | null>(null);
  const [paymentMode, setPaymentMode] = useState<"SANDBOX" | "PRODUCTION">("SANDBOX");
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodView[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Step 1: Customer info
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  // Step 2: Cameroon / Africa / Europe address
  const [country, setCountry] = useState("Cameroun");
  const [city, setCity] = useState("Douala");
  const [neighborhood, setNeighborhood] = useState("");
  const [landmark, setLandmark] = useState("");
  const [customerCoords, setCustomerCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [notes, setNotes] = useState("");

  // Step 3 & 4: Shipping & Payment
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodCode>(
    initialShipping in SHIPPING_OPTIONS ? initialShipping : "CAMEROON_MAJOR"
  );
  const [paymentProvider, setPaymentProvider] =
    useState<PaymentProviderCode>("CASH_ON_DELIVERY");
  const [promoCode, setPromoCode] = useState(initialPromo);
  const [confirmedTerms, setConfirmedTerms] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCheckoutData = useCallback(
    async (ship: ShippingMethodCode, code: string) => {
      const params = new URLSearchParams({ shippingMethod: ship });
      if (code.trim()) params.set("promoCode", code.trim());

      const [cartRes, payRes] = await Promise.all([
        fetch(`/api/cart?${params.toString()}`, { cache: "no-store" }),
        fetch("/api/payments/methods", { cache: "no-store" }),
      ]);

      if (cartRes.ok) {
        const cData = (await cartRes.json()) as { cart: CartSummary };
        setCart(cData.cart);
      }
      if (payRes.ok) {
        const pData = (await payRes.json()) as {
          paymentMode: "SANDBOX" | "PRODUCTION";
          providers: PaymentMethodView[];
        };
        setPaymentMode(pData.paymentMode);
        const enabled = pData.providers.filter((p) => p.enabled);
        setPaymentMethods(enabled);
        if (enabled.length > 0 && !enabled.some((p) => p.provider === paymentProvider)) {
          setPaymentProvider(enabled[0]!.provider);
        }
      }
      setLoading(false);
    },
    [paymentProvider]
  );

  useEffect(() => {
    void loadCheckoutData(shippingMethod, promoCode);
  }, [loadCheckoutData, shippingMethod, promoCode]);

  function handleNextStep() {
    setError(null);
    if (step === 1) {
      if (customerName.trim().length < 2 || customerPhone.trim().length < 8) {
        setError("Veuillez renseigner votre nom complet et votre numéro de téléphone.");
        return;
      }
    }
    if (step === 2) {
      if (city.trim().length < 2 || neighborhood.trim().length < 2) {
        setError("Veuillez renseigner la ville et le quartier de livraison.");
        return;
      }
    }
    setStep((s) => Math.min(6, s + 1));
  }

  async function handleCreateOrder() {
    setError(null);
    if (!confirmedTerms) {
      setError("Veuillez confirmer le récapitulatif de votre commande.");
      return;
    }

    setSubmitting(true);
    setStep(7);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          country,
          city,
          neighborhood,
          landmark,
          customerLat: customerCoords?.lat ?? null,
          customerLng: customerCoords?.lng ?? null,
          shippingMethod,
          paymentProvider,
          promoCode,
          displayCurrency: currency,
          notes,
        }),
      });
      const data = (await res.json()) as {
        order?: { orderNumber: string };
        paymentNotice?: string;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setStep(6);
        setError(data.error ?? "Impossible de créer la commande.");
        return;
      }

      notify({
        type: "success",
        title: `Commande ${data.order.orderNumber} créée`,
        description: data.paymentNotice,
      });
      router.push(`/commandes/${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setStep(6);
      setError("Erreur réseau lors de la création de la commande.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <ZapataLoader label="Préparation du checkout sécurisé…" />;
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <Card variant="luxury" className="p-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-[var(--color-fg)]">
            Votre panier est vide
          </h1>
          <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
            Ajoutez au moins un article en stock avant de procéder au paiement.
          </p>
          <div className="mt-6">
            <Link
              href="/catalogue"
              className="inline-flex min-h-11 items-center rounded-lg bg-[var(--color-gold)] px-6 text-sm font-semibold text-[#09090B]"
            >
              Retour au catalogue
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-10">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="gold">
            <Lock className="h-3 w-3" aria-hidden="true" />
            CHECKOUT SÉCURISÉ · 7 ÉTAPES
          </Badge>
          <Badge variant={paymentMode === "SANDBOX" ? "warning" : "success"}>
            {paymentMode === "SANDBOX"
              ? "MODE TEST / SANDBOX (AUCUN DÉBIT RÉEL)"
              : "MODE PRODUCTION"}
          </Badge>
        </div>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)]">
          Finaliser votre commande
        </h1>
      </header>

      {/* 7-Step Progress Bar */}
      <ol className="flex flex-wrap gap-2" aria-label="Étapes de commande">
        {STEPS.map((item) => (
          <li
            key={item.id}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
              step === item.id
                ? "border-[var(--color-gold)] bg-[var(--color-gold)] text-[#09090B] font-semibold"
                : step > item.id
                  ? "border-[var(--color-emerald)]/60 bg-[var(--color-emerald)]/15 text-[var(--color-emerald-text)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-fg-muted)]"
            }`}
          >
            {item.label}
          </li>
        ))}
      </ol>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Card variant="luxury" className="space-y-6">
            {step === 1 && (
              <>
                <CardHeader className="mb-0">
                  <CardTitle>Étape 1 — Informations client</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Nom complet"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex. Jean-Paul Fotso"
                  />
                  <Input
                    label="Téléphone (Cameroun / WhatsApp)"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+237 6XX XXX XXX"
                  />
                  <Input
                    label="Adresse e-mail (optionnel — pour la facture)"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="client@exemple.com"
                  />
                </CardContent>
              </>
            )}

            {step === 2 && (
              <>
                <CardHeader className="mb-0">
                  <CardTitle>Étape 2 — Adresse de livraison</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    label="Pays"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                  <Input
                    label="Ville"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Douala, Yaoundé, Bafoussam, Paris..."
                  />
                  <Input
                    label="Quartier / Arrondissement"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex. Bonapriso, Akwa, Bastos..."
                  />
                  <Input
                    label="Point de repère (recommandé au Cameroun)"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Ex. Carrefour, immeuble, pharmacie proche..."
                  />
                  <LocationPickerMap
                    cityHint={`${city} ${country}`}
                    value={customerCoords}
                    onChange={setCustomerCoords}
                  />
                  <Textarea
                    label="Instructions au livreur (optionnel)"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </CardContent>
              </>
            )}

            {step === 3 && (
              <>
                <CardHeader className="mb-0">
                  <CardTitle>Étape 3 — Mode de livraison</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.values(SHIPPING_OPTIONS).map((opt) => {
                    const selected = shippingMethod === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => setShippingMethod(opt.code)}
                        aria-pressed={selected}
                        className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                          selected
                            ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)]"
                            : "border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)]"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-[var(--color-fg)]">
                            {opt.labelFr}
                          </p>
                          <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
                            {opt.etaFr}
                          </p>
                        </div>
                        <span className="tabular-nums text-sm font-semibold text-[var(--color-gold-text)]">
                          {formatPrice(opt.feeXaf, currency, locale)}
                        </span>
                      </button>
                    );
                  })}
                </CardContent>
              </>
            )}

            {step === 4 && (
              <>
                <CardHeader className="mb-0">
                  <CardTitle>Étape 4 — Mode de paiement administrable</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {paymentMode === "SANDBOX" && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
                      <span>
                        <strong>Environnement Sandbox :</strong> les paiements en ligne
                        sont enregistrés en mode test (`SANDBOX`). Aucune donnée bancaire
                        n&apos;est stockée par ZAPATA Shop.
                      </span>
                    </div>
                  )}

                  {paymentMethods.map((method) => {
                    const selected = paymentProvider === method.provider;
                    return (
                      <button
                        key={method.provider}
                        type="button"
                        onClick={() => setPaymentProvider(method.provider)}
                        aria-pressed={selected}
                        className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                          selected
                            ? "border-[var(--color-gold)] bg-[var(--color-gold-soft)]"
                            : "border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)]"
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-[var(--color-fg)]">
                            {method.labelFr}
                          </p>
                          <p className="text-xs text-[var(--color-fg-muted)]">
                            {method.descriptionFr}
                          </p>
                        </div>
                        <Badge variant={method.liveReady ? "success" : "warning"}>
                          {method.mode === "SANDBOX"
                            ? "Sandbox"
                            : method.liveReady
                              ? "Actif"
                              : "Clés requises"}
                        </Badge>
                      </button>
                    );
                  })}
                </CardContent>
              </>
            )}

            {step === 5 && (
              <>
                <CardHeader className="mb-0">
                  <CardTitle>Étape 5 — Récapitulatif complet</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="grid gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs uppercase text-[var(--color-camel)]">Client</p>
                      <p className="font-medium text-[var(--color-fg)]">{customerName}</p>
                      <p className="text-xs">{customerPhone}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase text-[var(--color-camel)]">Livraison</p>
                      <p className="font-medium text-[var(--color-fg)]">
                        {city}, {neighborhood} ({country})
                      </p>
                      <p className="text-xs">{SHIPPING_OPTIONS[shippingMethod].labelFr}</p>
                    </div>
                  </div>

                  <Input
                    label="Code promotionnel (facultatif)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Ex. ZAPATA15"
                  />

                  <ul className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)]">
                    {cart.items.map((item) => (
                      <li key={item.id} className="flex justify-between p-3 text-xs">
                        <span>
                          <strong className="text-[var(--color-fg)]">{item.productName}</strong>{" "}
                          ({item.colorName} · {item.size}) × {item.quantity}
                        </span>
                        <span className="tabular-nums font-semibold text-[var(--color-gold-text)]">
                          {formatPrice(item.lineTotalXaf, currency, locale)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </>
            )}

            {step === 6 && (
              <>
                <CardHeader className="mb-0">
                  <CardTitle>Étape 6 — Confirmation finale</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3 rounded-xl border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] p-4 text-xs">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-gold-text)]" aria-hidden="true" />
                    <p className="text-[var(--color-fg)]">
                      Tous les prix, remises et stocks sont revérifiés atomiquement
                      côté serveur au moment de la validation. Mode paiement actuel :{" "}
                      <strong>{paymentMode}</strong> ({paymentProvider}).
                    </p>
                  </div>

                  <label className="flex items-start gap-3 text-xs text-[var(--color-fg)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={confirmedTerms}
                      onChange={(e) => setConfirmedTerms(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-[var(--color-gold)]"
                    />
                    <span>
                      Je confirme l&apos;exactitude de mon adresse et accepte la
                      création de cette commande pour un montant total serveur de{" "}
                      <strong>{formatPrice(cart.totalXaf, currency, locale)}</strong>.
                    </span>
                  </label>
                </CardContent>
              </>
            )}

            {step === 7 && (
              <div className="py-10 text-center">
                <ZapataLoader label="Création atomique de votre commande sur PostgreSQL…" />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-[var(--color-danger)]/50 bg-[var(--color-danger)]/10 p-3 text-xs text-[var(--color-danger-text)]"
              >
                {error}
              </p>
            )}

            {step < 7 && (
              <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                {step > 1 ? (
                  <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
                    Précédent
                  </Button>
                ) : (
                  <Link
                    href="/panier"
                    className="text-xs font-medium text-[var(--color-fg-muted)] hover:text-[var(--color-gold-text)]"
                  >
                    ← Retour au panier
                  </Link>
                )}

                {step < 6 ? (
                  <Button variant="primary" onClick={handleNextStep}>
                    Continuer
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    onClick={() => void handleCreateOrder()}
                    isLoading={submitting}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Confirmer la commande
                  </Button>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Sticky Order Totals */}
        <div className="lg:col-span-4">
          <Card variant="elevated" className="sticky top-24 space-y-4">
            <CardHeader className="mb-0">
              <CardTitle className="text-xl">Montant serveur</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span>Articles ({cart.itemCount})</span>
                <span className="tabular-nums text-[var(--color-fg)]">
                  {formatPrice(cart.subtotalXaf, currency, locale)}
                </span>
              </div>
              {cart.discountXaf > 0 && (
                <div className="flex justify-between text-[var(--color-emerald-text)]">
                  <span>Remise</span>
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
                <span>Total final</span>
                <span className="tabular-nums text-[var(--color-gold-text)]">
                  {formatPrice(cart.totalXaf, currency, locale)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<ZapataLoader />}>
      <CheckoutContent />
    </Suspense>
  );
}
