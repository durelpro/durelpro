"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { sanitizeSafeRedirectPath } from "@/lib/security/redirect";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

function ConnexionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("E-mail ou mot de passe incorrect.");
      } else {
        const destination = sanitizeSafeRedirectPath(
          searchParams.get("callbackUrl"),
          "/compte"
        );
        router.push(destination);
        router.refresh();
      }
    } catch {
      setError("Erreur de connexion. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }

  return (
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
      <Input
        label="Mot de passe"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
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
        Se connecter
      </Button>
    </form>
  );
}

export default function ConnexionPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card variant="luxury">
        <CardHeader>
          <Badge variant="gold" className="w-fit">
            ESPACE MEMBRE ZAPATA
          </Badge>
          <CardTitle className="mt-2 text-3xl">Connexion</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={
              <p className="text-xs text-[var(--color-fg-muted)]">
                Chargement du formulaire...
              </p>
            }
          >
            <ConnexionForm />
          </Suspense>

          <div className="mt-5 flex flex-col gap-2 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-fg-muted)]">
            <Link
              href="/mot-de-passe-oublie"
              className="text-[var(--color-gold-text)] hover:underline"
            >
              Mot de passe oublié ?
            </Link>
            <p>
              Nouveau chez ZAPATA Shop ?{" "}
              <Link
                href="/inscription"
                className="font-semibold text-[var(--color-gold-text)] hover:underline"
              >
                Créer un compte
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
