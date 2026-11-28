"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export default function MotDePasseOubliePage() {
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);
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
      };
      if (!response.ok) {
        setError(payload.error ?? "Impossible de traiter la demande.");
      } else {
        setStatusMessage(
          payload.message ??
            "Demande enregistrée. Consultez votre messagerie."
        );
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
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Adresse e-mail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vous@exemple.com"
            />
            {error && (
              <p role="alert" className="text-xs text-[var(--color-danger-text)]">
                {error}
              </p>
            )}
            {statusMessage && (
              <p
                role="status"
                className="rounded-lg border border-[var(--color-emerald)]/50 bg-[var(--color-emerald)]/15 p-3 text-xs text-[var(--color-emerald-text)]"
              >
                {statusMessage}
              </p>
            )}
            <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
              Demander la réinitialisation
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
