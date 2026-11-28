"use client";

import * as React from "react";
import { Award, Cake, Copy, Gift, Share2, Users } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export interface LoyaltyDashboardPayload {
  account: {
    id: string;
    pointsBalance: number;
    lifetimePoints: number;
    tier: "BRONZE" | "SILVER" | "GOLD";
    tierMeta: {
      labelFr: string;
      earnMultiplier: number;
      birthdayBonusPoints: number;
      earlyAccess: boolean;
      benefitsFr: readonly string[];
    };
    nextTier: {
      tier: string;
      labelFr: string;
      pointsRemaining: number;
    } | null;
    birthDate: string | null;
    birthdayAlreadyClaimed: boolean;
    pointsValueXaf: number;
    transactions: Array<{
      id: string;
      type: string;
      points: number;
      reason: string;
      createdAt: string;
    }>;
  };
  referral: {
    code: string;
    shareUrlPath: string;
    whatsappShareUrl: string;
    referrerRewardPoints: number;
    refereeRewardPoints: number;
    appliedReferral: {
      code: string;
      status: string;
      referrerName: string;
    } | null;
    referralsSent: Array<{
      id: string;
      code: string;
      status: string;
      refereeLabel: string;
      rewardedAt: string | null;
      createdAt: string;
    }>;
  };
}

export function LoyaltyReferralClient({
  initialData,
}: {
  initialData: LoyaltyDashboardPayload;
}) {
  const [data, setData] = React.useState<LoyaltyDashboardPayload>(initialData);
  const [redeemPoints, setRedeemPoints] = React.useState("200");
  const [birthDate, setBirthDate] = React.useState(initialData.account.birthDate ?? "");
  const [referralInput, setReferralInput] = React.useState("");
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const [voucherCode, setVoucherCode] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function refresh() {
    const res = await fetch("/api/loyalty", { cache: "no-store" });
    if (res.ok) {
      setData((await res.json()) as LoyaltyDashboardPayload);
    }
  }

  async function handleRedeem(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    setVoucherCode(null);
    try {
      const res = await fetch("/api/loyalty/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ points: Number(redeemPoints) }),
      });
      const json = (await res.json()) as {
        error?: string;
        voucher?: { voucherCode: string; discountXaf: number };
      };
      if (!res.ok) {
        setFeedback(json.error ?? "Échange impossible.");
        return;
      }
      setVoucherCode(json.voucher?.voucherCode ?? null);
      setFeedback(
        `Bon fidélité créé : ${json.voucher?.voucherCode} (-${formatPrice(
          json.voucher?.discountXaf ?? 0,
          "XAF",
          "fr"
        )}) utilisable immédiatement au checkout.`
      );
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleBirthday(claimBonus: boolean) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/loyalty/birthday", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birthDate: birthDate || undefined,
          claimBonus,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        claimed?: boolean;
        bonusPoints?: number;
      };
      if (!res.ok) {
        setFeedback(json.error ?? "Action impossible.");
        return;
      }
      setFeedback(
        json.claimed
          ? `Joyeux anniversaire ! +${json.bonusPoints} points ajoutés à votre solde.`
          : "Date d'anniversaire enregistrée."
      );
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleApplyReferral(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/referrals/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: referralInput }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(json.error ?? "Code refusé.");
        return;
      }
      setReferralInput("");
      setFeedback(
        "Code parrain enregistré ! Vos récompenses seront débloquées après votre premier achat confirmé."
      );
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  function copyReferralLink() {
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${data.referral.shareUrlPath}`
        : data.referral.shareUrlPath;
    void navigator.clipboard?.writeText(fullUrl);
    setFeedback("Lien de parrainage copié dans le presse-papiers.");
  }

  const { account, referral } = data;

  return (
    <div className="space-y-8">
      {feedback && (
        <div
          role="status"
          className="rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/10 px-4 py-3 text-xs"
        >
          {feedback}
          {voucherCode && (
            <span className="ml-2 rounded bg-[var(--color-surface)] px-2 py-0.5 font-mono font-semibold text-[var(--color-gold-text)]">
              {voucherCode}
            </span>
          )}
        </div>
      )}

      {/* Résumé Fidélité Bronze / Argent / Or */}
      <div className="grid gap-5 md:grid-cols-3">
        <Card variant="luxury">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wider">
              <Award className="h-4 w-4 text-[var(--color-gold-text)]" />
              Niveau {account.tierMeta.labelFr}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-display text-4xl font-semibold text-[var(--color-gold-text)]">
              {account.pointsBalance} pts
            </p>
            <p className="mt-1 text-xs text-[var(--color-fg-muted)]">
              Valeur d&apos;échange :{" "}
              {formatPrice(account.pointsValueXaf, "XAF", "fr")} · Cumul vie :{" "}
              {account.lifetimePoints} pts
            </p>
            {account.nextTier && (
              <p className="mt-2 text-xs text-[var(--color-camel)]">
                Encore {account.nextTier.pointsRemaining} pts pour atteindre le niveau{" "}
                {account.nextTier.labelFr}.
              </p>
            )}
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-sm uppercase tracking-wider">
              Avantages de votre statut
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {account.tierMeta.earlyAccess && (
              <Badge variant="gold">Accès anticipé ventes privées actif</Badge>
            )}
            <ul className="list-disc space-y-1 pl-4 text-[var(--color-fg-muted)]">
              {account.tierMeta.benefitsFr.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-wider">
              <Cake className="h-4 w-4 text-[var(--color-gold-text)]" />
              Cadeau d&apos;anniversaire
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              label="Votre date de naissance"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => handleBirthday(false)}
              >
                Enregistrer
              </Button>
              <Button
                size="sm"
                disabled={busy || account.birthdayAlreadyClaimed}
                onClick={() => handleBirthday(true)}
              >
                {account.birthdayAlreadyClaimed
                  ? "Déjà réclamé cette année"
                  : `Réclamer +${account.tierMeta.birthdayBonusPoints} pts`}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Échange de points & Parrainage */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Gift className="h-4 w-4 text-[var(--color-gold-text)]" />
              Échanger vos points contre un code promo XAF
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRedeem} className="space-y-4">
              <p className="text-xs text-[var(--color-fg-muted)]">
                Barème officiel serveur : <strong>100 pts = 1 000 XAF</strong> (échange par
                tranche de 100 pts, minimum 200 pts). Génère un code personnel à usage
                unique valable 30 jours au checkout.
              </p>
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <Input
                    label="Points à échanger"
                    type="number"
                    min={200}
                    step={100}
                    value={redeemPoints}
                    onChange={(e) => setRedeemPoints(e.target.value)}
                  />
                </div>
                <Button type="submit" disabled={busy || account.pointsBalance < 200}>
                  Convertir en bon
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card variant="luxury">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-[var(--color-gold-text)]" />
              Programme Parrainage ZAPATA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <p className="text-[var(--color-fg-muted)]">
              Offrez <strong>+{referral.refereeRewardPoints} pts</strong> à chaque filleul
              et gagnez <strong>+{referral.referrerRewardPoints} pts</strong> dès son
              premier achat confirmé (protection anti-abus active côté serveur).
            </p>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--color-gold)]/40 bg-[var(--color-surface)] p-3">
              <span className="font-mono text-base font-semibold text-[var(--color-gold-text)]">
                {referral.code}
              </span>
              <div className="ml-auto flex gap-2">
                <Button size="sm" variant="secondary" onClick={copyReferralLink}>
                  <Copy className="mr-1 h-3.5 w-3.5" /> Copier lien
                </Button>
                <a
                  href={referral.whatsappShareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-medium text-white hover:bg-emerald-500"
                >
                  <Share2 className="h-3.5 w-3.5" /> WhatsApp
                </a>
              </div>
            </div>

            {referral.appliedReferral ? (
              <p className="text-[var(--color-gold-text)]">
                Parrain rattaché : <strong>{referral.appliedReferral.referrerName}</strong>{" "}
                (statut : {referral.appliedReferral.status})
              </p>
            ) : (
              <form onSubmit={handleApplyReferral} className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Vous avez un code parrain ?"
                    placeholder="ex: ZPT-A1B2C3"
                    value={referralInput}
                    onChange={(e) => setReferralInput(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" size="sm" disabled={busy}>
                  Appliquer
                </Button>
              </form>
            )}

            {referral.referralsSent.length > 0 && (
              <div className="border-t border-[var(--color-border)] pt-3">
                <p className="mb-1.5 font-semibold">
                  Vos filleuls ({referral.referralsSent.length})
                </p>
                <ul className="space-y-1">
                  {referral.referralsSent.map((r) => (
                    <li key={r.id} className="flex items-center justify-between">
                      <span>{r.refereeLabel}</span>
                      <Badge
                        variant={r.status === "REWARDED" ? "success" : "neutral"}
                      >
                        {r.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Historique des transactions fidélité */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Historique des transactions fidélité ({account.transactions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {account.transactions.length === 0 ? (
            <p className="text-xs text-[var(--color-fg-muted)]">
              Aucune transaction fidélité pour le moment. Vos achats confirmés, bonus
              anniversaire et parrainages apparaîtront ici.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--color-border)] text-xs">
              {account.transactions.map((t) => (
                <li
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <p className="font-medium text-[var(--color-fg)]">{t.reason}</p>
                    <p className="text-[var(--color-fg-muted)]">
                      {new Date(t.createdAt).toLocaleString("fr-FR")} · {t.type}
                    </p>
                  </div>
                  <span
                    className={`tabular-nums font-semibold ${
                      t.points >= 0
                        ? "text-emerald-400"
                        : "text-[var(--color-gold-text)]"
                    }`}
                  >
                    {t.points >= 0 ? `+${t.points}` : t.points} pts
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
