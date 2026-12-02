"use client";

import { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export default function MotDePasseOubliePage() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);
    setDevResetUrl(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const payload = (await response.json()) as {
        message?: string;
        error?: string;
        devResetUrl?: string;
      };
      if (!response.ok) {
        setError(payload.error ?? "Impossible de traiter la demande.");
      } else {
        setStatusMessage(
          payload.message ??
            "Si un compte correspond à cette adresse, un e-mail de réinitialisation vient d'être envoyé."
        );
        if (payload.devResetUrl) {
          setDevResetUrl(payload.devResetUrl);
        }
      }
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card variant="luxury">
        <CardHeader>
          <Badge variant="gold" className="w-fit">
            SÉCURITÉ COMPTE
          </Badge>
          <CardTitle className="mt-2 text-3xl">Mot de passe oublié</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-xs leading-relaxed text-[var(--color-fg-muted)]">
            Saisissez l&apos;adresse e-mail associée à votre compte ZAPATA Shop.
            Vous recevrez un lien sécurisé valable 1 heure pour définir un nouveau mot de passe.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Adresse e-mail"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.com"
            />
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-[var(--color-danger)]/50 bg-[var(--color-danger)]/10 p-3 text-xs text-[var(--color-danger-text)]"
              >
                {error}
              </p>
            )}
            {statusMessage && (
              <div
                role="status"
                className="space-y-2 rounded-lg border border-[var(--color-emerald)]/50 bg-[var(--color-emerald)]/15 p-3 text-xs text-[var(--color-emerald-text)]"
              >
                <p className="flex items-start gap-2">
                  <MailCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{statusMessage}</span>
                </p>
                {devResetUrl && (
                  <div className="mt-2 rounded-md border border-[var(--color-gold-border)] bg-[var(--color-bg)]/80 p-2.5 text-[var(--color-fg)]">
                    <p className="font-semibold text-[var(--color-gold-text)]">
                      Lien direct (développement local uniquement) :
                    </p>
                    <Link
                      href={devResetUrl}
                      className="mt-1 inline-block break-all font-mono text-[11px] text-[var(--color-gold-text)] underline"
                    >
                      {devResetUrl}
                    </Link>
                  </div>
                )}
              </div>
            )}
            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={loading}
            >
              Envoyer le lien de réinitialisation
            </Button>
          </form>

          <p className="mt-5 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-fg-muted)]">
            <Link
              href="/connexion"
              className="font-semibold text-[var(--color-gold-text)] hover:underline"
            >
              ← Retour à la connexion
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
