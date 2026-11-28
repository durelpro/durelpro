"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

function InscriptionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const parrain = searchParams.get("parrain");
    if (parrain && !referralCode) {
      setReferralCode(parrain.trim().toUpperCase());
    }
  }, [referralCode, searchParams]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password, referralCode }),
      });

      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Impossible de créer le compte.");
        return;
      }

      await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      router.push("/compte");
      router.refresh();
    } catch {
      setError("Erreur réseau lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Nom complet"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ex. Jean-Paul Fotso"
      />
      <Input
        label="Adresse e-mail"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="vous@exemple.com"
      />
      <Input
        label="Téléphone (optionnel)"
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="+237 6XX XXX XXX"
      />
      <Input
        label="Mot de passe"
        type="password"
        autoComplete="new-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        helperText="8 caractères minimum avec majuscule, minuscule et chiffre."
      />
      <Input
        label="Code parrain (optionnel)"
        value={referralCode}
        onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
        placeholder="Ex. ZPT-A1B2C3"
        helperText="Débloque +200 points fidélité après votre premier achat confirmé."
      />

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-[var(--color-danger)]/50 bg-[var(--color-danger)]/10 p-3 text-xs text-[var(--color-danger-text)]"
        >
          {error}
        </p>
      )}

      <Button type="submit" variant="primary" className="w-full" isLoading={loading}>
        Créer mon compte
      </Button>
    </form>
  );
}

export default function InscriptionPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card variant="luxury">
        <CardHeader>
          <Badge variant="gold" className="w-fit">
            NOUVEAU COMPTE CLIENT
          </Badge>
          <CardTitle className="mt-2 text-3xl">Inscription</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={
              <p className="text-xs text-[var(--color-fg-muted)]">
                Chargement du formulaire...
              </p>
            }
          >
            <InscriptionForm />
          </Suspense>

          <p className="mt-5 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-fg-muted)]">
            Déjà inscrit ?{" "}
            <Link
              href="/connexion"
              className="font-semibold text-[var(--color-gold-text)] hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
