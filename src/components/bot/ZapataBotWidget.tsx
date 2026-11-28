"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type {
  BotProductSuggestion,
  WhatsAppEscalation,
} from "@/services/zapata-bot";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  suggestions?: readonly BotProductSuggestion[];
  whatsapp?: WhatsAppEscalation;
}

const QUICK_PROMPTS = [
  "Quelles sont vos promotions actives ?",
  "Frais de livraison à Douala et en Europe ?",
  "Propose-moi une tenue élégante",
  "Je veux parler à un conseiller WhatsApp",
] as const;

export function ZapataBotWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Bonjour, je suis l'assistant ZAPATA Shop. Je réponds uniquement à partir des vraies données du catalogue (produits, tailles, stocks, promotions, livraison, suivi de commande ZPT-...) et je peux transférer vos demandes spéciales sur WhatsApp.",
    },
  ]);

  const productSlug = pathname.startsWith("/produit/")
    ? pathname.replace("/produit/", "").split("/")[0]
    : undefined;

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/bot/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          conversationId,
          currentPath: pathname,
          productSlug,
        }),
      });

      const data = (await res.json()) as {
        conversationId?: string;
        reply?: string;
        suggestions?: readonly BotProductSuggestion[];
        whatsappEscalation?: WhatsAppEscalation;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            sender: "bot",
            text:
              data.error ??
              "Une erreur est survenue. Vous pouvez réessayer ou nous contacter sur /contact.",
          },
        ]);
        return;
      }

      if (data.conversationId) {
        setConversationId(data.conversationId);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text: data.reply!,
          suggestions: data.suggestions,
          whatsapp: data.whatsappEscalation,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "Connexion interrompue. Vérifiez votre réseau puis réessayez.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* Floating Concierge Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? "Fermer l'assistant ZAPATA" : "Ouvrir l'assistant ZAPATA"}
        className="fixed right-5 bottom-5 z-40 inline-flex h-13 items-center gap-2 rounded-full border border-[var(--color-gold)] bg-[#09090B] px-4 text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)] shadow-[var(--shadow-elevated)] transition-transform hover:scale-[1.03] cursor-pointer"
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Bot className="h-4 w-4 text-[var(--color-gold)]" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">Bot ZAPATA</span>
      </button>

      {/* Slide-Over Chat Panel */}
      {open && (
        <aside
          aria-label="Assistant conversationnel ZAPATA Shop"
          className="fixed right-4 bottom-20 z-50 flex h-[540px] max-h-[75vh] w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-[var(--color-gold-border)] bg-[var(--color-surface)] shadow-[var(--shadow-elevated)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[#09090B] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] text-[var(--color-gold-text)]">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-base font-semibold text-[#F6F2EA]">
                  Conciergerie ZAPATA
                </p>
                <p className="text-[10px] uppercase tracking-widest text-[var(--color-camel)]">
                  Catalogue réel · Zéro donnée inventée
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer la fenêtre de chat"
              className="inline-flex h-8 w-8 items-center justify-center rounded text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-xl px-3.5 py-2.5 leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[var(--color-gold)] text-[#09090B] font-medium"
                      : "border border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-fg)]"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="w-full space-y-1.5">
                    {msg.suggestions.map((sug) => (
                      <Link
                        key={sug.slug}
                        href={`/produit/${sug.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-2.5 hover:border-[var(--color-gold-border)]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[var(--color-fg)]">
                            {sug.name}
                          </p>
                          <p className="text-[10px] text-[var(--color-fg-muted)]">
                            {sug.priceLabel} · {sug.stockLabel}
                          </p>
                        </div>
                        {sug.isAiGenerated && (
                          <Badge variant="illustrative">Illustratif</Badge>
                        )}
                      </Link>
                    ))}
                  </div>
                )}

                {msg.whatsapp?.recommended && (
                  <div className="w-full rounded-xl border border-[var(--color-emerald)]/50 bg-[var(--color-emerald)]/15 p-3 space-y-2">
                    <p className="text-[11px] font-medium text-[var(--color-emerald-text)]">
                      Transfert conciergerie WhatsApp
                    </p>
                    {msg.whatsapp.configured && msg.whatsapp.url ? (
                      <a
                        href={msg.whatsapp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--color-emerald)] px-3 text-xs font-semibold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Continuer sur WhatsApp
                      </a>
                    ) : (
                      <p className="text-[11px] text-[var(--color-fg-muted)]">
                        Numéro WhatsApp administrable non encore renseigné.{" "}
                        <Link
                          href="/contact"
                          onClick={() => setOpen(false)}
                          className="text-[var(--color-gold-text)] underline"
                        >
                          Ouvrir la page Contact
                        </Link>
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--color-border)] px-3 py-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => void sendMessage(qp)}
                className="shrink-0 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-2.5 py-1 text-[10px] text-[var(--color-fg-muted)] hover:border-[var(--color-gold-border)] hover:text-[var(--color-gold-text)] cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[var(--color-border)] p-3"
          >
            <label htmlFor="zapata-bot-input" className="sr-only">
              Votre question à ZAPATA Shop
            </label>
            <input
              id="zapata-bot-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question (produit, taille, ZPT-...)..."
              className="min-h-10 flex-1 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 text-xs text-[var(--color-fg)] focus:border-[var(--color-gold)]"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={loading}
              aria-label="Envoyer le message"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </form>
        </aside>
      )}
    </>
  );
}
