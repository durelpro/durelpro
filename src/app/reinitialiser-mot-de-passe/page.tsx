"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, KeyRound, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

interface PasswordRule {
  label: string;
  met: boolean;
}

function getPasswordRules(password: string): PasswordRule[] {
  return [
    { label: "Au moins 8 caractères", met: password.length >= 8 },
    { label: "Au moins une lettre majuscule (A-Z)", met: /[A-Z]/.test(password) },
    { label: "Au moins une lettre minuscule (a-z)", met: /[a-z]/.test(password) },
    { label: "Au moins un chiffre (0-9)", met: /[0-9]/.test(password) },
  ];
}

function ReinitialiserMotDePasseForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";

  const [checkingToken, setCheckingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyToken() {
      if (!token) {
        if (active) {
          setTokenValid(false);
          setTokenError(
            "Lien de réinitialisation incomplet. Veuillez demander un nouveau lien."
          );
          setCheckingToken(false);
        }
        return;
      }

      try {
        const res = await fetch(
          `/api/auth/reset-password?token=${encodeURIComponent(token)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as { valid?: boolean; error?: string };
        if (!active) return;

        if (res.ok && data.valid) {
          setTokenValid(true);
          setTokenError(null);
        } else {
          setTokenValid(false);
          setTokenError(
            data.error ?? "Ce lien de réinitialisation est invalide ou a expiré."
          );
        }
      } catch {
        if (active) {
          setTokenValid(false);
          setTokenError(
            "Impossible de vérifier votre lien pour le moment. Réessayez dans un instant."
          );
        }
      } finally {
        if (active) {
          setCheckingToken(false);
        }
      }
    }

    void verifyToken();
    return () => {
      active = false;
    };
  }, [token]);

  const rules = getPasswordRules(password);
  const allRulesMet = rules.every((rule) => rule.met);
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!allRulesMet) {
      setError("Veuillez respecter tous les critères de sécurité du mot de passe.");
      return;
    }

    if (!passwordsMatch) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const payload = (await response.json()) as {
        message?: string;
        error?: string;
        details?: Record<string, string[] | undefined>;
      };

      if (!response.ok) {
        const fieldError = payload.details?.password?.[0] ?? payload.details?.token?.[0];
        setError(
          fieldError ?? payload.error ?? "Impossible de réinitialiser le mot de passe."
        );
      } else {
        setSuccessMessage(
          payload.message ?? "Votre mot de passe a été mis à jour avec succès."
        );
      }
    } catch {
      setError("Erreur réseau. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingToken) {
    return (
      <p className="text-sm text-[var(--color-fg-muted)]">
        Vérification de votre lien de réinitialisation…
      </p>
    );
  }

  if (successMessage) {
    return (
      <div className="space-y-5">
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-[var(--color-emerald)]/50 bg-[var(--color-emerald)]/15 p-4 text-sm text-[var(--color-emerald-text)]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">{successMessage}</p>
            <p className="text-xs opacity-90">
              Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
            </p>
          </div>
        </div>
        <Link
          href="/connexion"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[var(--color-gold)] px-4 text-sm font-semibold uppercase tracking-wider text-[#09090B] transition hover:brightness-110"
        >
          Accéder à la connexion
        </Link>
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="space-y-5">
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[var(--color-danger)]/50 bg-[var(--color-danger)]/10 p-4 text-sm text-[var(--color-danger-text)]"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>{tokenError ?? "Lien de réinitialisation invalide ou expiré."}</p>
        </div>
        <Link
          href="/mot-de-passe-oublie"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[var(--color-gold)] px-4 text-sm font-semibold uppercase tracking-wider text-[#09090B] transition hover:brightness-110"
        >
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="relative">
        <Input
          label="Nouveau mot de passe"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={
            showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"
          }
          className="absolute top-8.5 right-3 inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--color-fg-muted)] hover:text-[var(--color-fg)] cursor-pointer"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <Input
        label="Confirmer le nouveau mot de passe"
        type={showPassword ? "text" : "password"}
        autoComplete="new-password"
        required
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="••••••••"
      />

      <ul className="space-y-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs">
        {rules.map((rule) => (
          <li
            key={rule.label}
            className={
              rule.met
                ? "text-[var(--color-emerald-text)]"
                : "text-[var(--color-fg-muted)]"
            }
          >
            {rule.met ? "✓" : "•"} {rule.label}
          </li>
        ))}
        <li
          className={
            passwordsMatch
              ? "text-[var(--color-emerald-text)]"
              : "text-[var(--color-fg-muted)]"
          }
        >
          {passwordsMatch ? "✓" : "•"} Confirmation identique
        </li>
      </ul>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-[var(--color-danger)]/50 bg-[var(--color-danger)]/10 p-3 text-xs text-[var(--color-danger-text)]"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        isLoading={loading}
      >
        <KeyRound className="h-4 w-4" aria-hidden="true" />
        Enregistrer le nouveau mot de passe
      </Button>
    </form>
  );
}

export default function ReinitialiserMotDePassePage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Card variant="luxury">
        <CardHeader>
          <Badge variant="gold" className="w-fit">
            SÉCURITÉ COMPTE
          </Badge>
          <CardTitle className="mt-2 text-3xl">Nouveau mot de passe</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense
            fallback={
              <p className="text-xs text-[var(--color-fg-muted)]">
                Chargement du formulaire de réinitialisation…
              </p>
            }
          >
            <ReinitialiserMotDePasseForm />
          </Suspense>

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
