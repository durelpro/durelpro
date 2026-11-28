"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";

export default function ContactPage() {
  const { notify } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ?? "";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2 || !email.includes("@") || message.trim().length < 10) {
      setError(
        "Veuillez renseigner votre nom, une adresse e-mail valide et un message d'au moins 10 caractères."
      );
      return;
    }
    setSubmitted(true);
    notify({
      type: "success",
      title: "Message prêt",
      description:
        "Votre demande a été validée localement. La messagerie serveur complète sera connectée en Phase 6.",
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <header className="space-y-3">
        <Badge variant="gold">CONCIERGERIE ZAPATA SHOP</Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          Nous Contacter
        </h1>
        <p className="max-w-2xl text-sm text-[var(--color-fg-muted)]">
          Besoin d&apos;un conseil pointure, d&apos;une commande spéciale ou
          d&apos;une livraison vers le Cameroun, l&apos;Afrique ou l&apos;Europe ?
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <Card variant="luxury" className="md:col-span-2">
          <CardHeader>
            <CardTitle>Envoyer une demande</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label="Nom complet"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Ex. Marie-Claire Mbarga"
              />
              <Input
                label="Adresse e-mail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="vous@exemple.com"
              />
              <Textarea
                label="Votre message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                placeholder="Précisez le modèle, la pointure ou votre ville de livraison..."
              />
              {error && (
                <p role="alert" className="text-xs text-[var(--color-danger-text)]">
                  {error}
                </p>
              )}
              {submitted && (
                <p
                  role="status"
                  className="rounded-lg border border-[var(--color-emerald)]/50 bg-[var(--color-emerald)]/15 p-3 text-xs text-[var(--color-emerald-text)]"
                >
                  Demande validée. L&apos;enregistrement en base `Conversation`
                  et l&apos;assistant ZAPATA seront reliés en Phase 6.
                </p>
              )}
              <Button type="submit" variant="primary">
                Valider la demande
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle className="text-xl">Conciergerie WhatsApp</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">
              Échange direct avec notre équipe pour vérifier une pointure ou
              organiser une livraison express.
            </p>
            {whatsappNumber ? (
              <a
                href={`https://wa.me/${encodeURIComponent(whatsappNumber.replace(/[^\d]/g, ""))}?text=${encodeURIComponent("Bonjour ZAPATA Shop, j'aimerais un renseignement.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-emerald)] px-4 text-sm font-semibold text-white hover:brightness-110"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Ouvrir WhatsApp
              </a>
            ) : (
              <p className="rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] p-3 text-xs text-[var(--color-fg-muted)]">
                Numéro WhatsApp non encore configuré (`NEXT_PUBLIC_WHATSAPP_NUMBER`).
                Il sera administrable dans les paramètres boutique (Phase 7).
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
