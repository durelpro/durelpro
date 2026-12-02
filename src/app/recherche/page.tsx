"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Mic,
  MicOff,
  Search,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import { usePreferences } from "@/components/providers/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ZapataLoader } from "@/components/ui/Loader";
import { useToast } from "@/components/ui/Toast";
import { formatPrice } from "@/lib/currency";
import type { SearchFacets, SearchProductResult } from "@/services/search";

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export default function RecherchePage() {
  const { currency, locale } = usePreferences();
  const { notify } = useToast();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [minPriceXaf, setMinPriceXaf] = useState("");
  const [maxPriceXaf, setMaxPriceXaf] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [realPhotosOnly, setRealPhotosOnly] = useState(false);

  const [results, setResults] = useState<SearchProductResult[]>([]);
  const [facets, setFacets] = useState<SearchFacets>({
    categories: [],
    colors: [],
    sizes: [],
  });
  const [loading, setLoading] = useState(true);

  // Image search state
  const [visualHex, setVisualHex] = useState<string | null>(null);
  const [imageSearching, setImageSearching] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Voice search progressive enhancement
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const win = window as Window & {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    setVoiceSupported(
      Boolean(win.SpeechRecognition || win.webkitSpeechRecognition)
    );
  }, []);

  const runSearch = useCallback(async () => {
    setLoading(true);
    setVisualHex(null);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category !== "all") params.set("category", category);
    if (color) params.set("color", color);
    if (size) params.set("size", size);
    if (minPriceXaf) params.set("minPriceXaf", minPriceXaf);
    if (maxPriceXaf) params.set("maxPriceXaf", maxPriceXaf);
    if (inStockOnly) params.set("inStock", "true");
    if (realPhotosOnly) params.set("realPhotosOnly", "true");

    try {
      const res = await fetch(`/api/search?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          results: SearchProductResult[];
          facets: SearchFacets;
        };
        setResults(data.results);
        setFacets(data.facets);
      }
    } finally {
      setLoading(false);
    }
  }, [
    query,
    category,
    color,
    size,
    minPriceXaf,
    maxPriceXaf,
    inStockOnly,
    realPhotosOnly,
  ]);

  useEffect(() => {
    void runSearch();
  }, [runSearch]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageSearching(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/search/image", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        dominantHex?: string;
        results?: SearchProductResult[];
        error?: string;
      };
      if (!res.ok || !data.results) {
        notify({
          type: "error",
          title: "Recherche par image",
          description: data.error ?? "Impossible d'analyser cette image.",
        });
        return;
      }
      setVisualHex(data.dominantHex ?? null);
      setResults(data.results);
      notify({
        type: "success",
        title: "Analyse visuelle terminée",
        description: `Teinte dominante détectée : ${data.dominantHex} (${data.results.length} correspondances).`,
      });
    } finally {
      setImageSearching(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleToggleVoice() {
    if (typeof window === "undefined") return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as Window & {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    const recognition = new Ctor();
    recognition.lang = locale === "fr" ? "fr-FR" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) {
        setQuery(transcript);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-10">
      <header className="max-w-3xl space-y-3">
        <Badge variant="gold">RECHERCHE AVANCÉE · TEXTE · IMAGE · VOIX</Badge>
        <h1 className="font-display text-4xl font-semibold text-[var(--color-fg)] sm:text-5xl">
          Rechercher dans ZAPATA Shop
        </h1>
        <p className="text-sm text-[var(--color-fg-muted)]">
          Recherche en direct sur le catalogue PostgreSQL : texte, catégorie,
          budget XAF, couleur, taille, disponibilité réelle, similarité par
          image et dictée vocale.
        </p>
      </header>

      {/* Main Search Bar + Voice + Visual Upload */}
      <Card variant="luxury" className="space-y-5">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-gold-text)]"
              aria-hidden="true"
            />
            <label htmlFor="advanced-search-input" className="sr-only">
              Rechercher un modèle, une marque, un SKU ou une couleur
            </label>
            <input
              id="advanced-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex. Air Max Dn, J.M. Weston, Ndop, Noir, Oud..."
              className="min-h-12 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] pr-4 pl-10 text-base text-[var(--color-fg)] focus:border-[var(--color-gold)] sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {voiceSupported && (
              <Button
                variant={listening ? "primary" : "secondary"}
                onClick={handleToggleVoice}
                aria-label={
                  listening
                    ? "Arrêter la recherche vocale"
                    : "Lancer la recherche vocale"
                }
              >
                {listening ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
                {listening ? "Écoute…" : "Voix"}
              </Button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={(e) => void handleImageUpload(e)}
              className="sr-only"
              id="visual-search-upload"
            />
            <Button
              variant="outline"
              isLoading={imageSearching}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              Par image
            </Button>
          </div>
        </div>

        {/* Multi-Criteria Filter Matrix */}
        <div className="grid gap-3 border-t border-[var(--color-border)] pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-cat"
              className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-fg-muted)]"
            >
              Catégorie
            </label>
            <select
              id="filter-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-10 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 text-xs text-[var(--color-fg)]"
            >
              <option value="all">Toutes les catégories</option>
              {facets.categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.nameFr}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-color"
              className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-fg-muted)]"
            >
              Couleur
            </label>
            <select
              id="filter-color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="min-h-10 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 text-xs text-[var(--color-fg)]"
            >
              <option value="">Toutes les couleurs</option>
              {facets.colors.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="filter-size"
              className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-fg-muted)]"
            >
              Taille
            </label>
            <select
              id="filter-size"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="min-h-10 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-bg-subtle)] px-3 text-xs text-[var(--color-fg)]"
            >
              <option value="">Toutes les tailles</option>
              {facets.sizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Prix min (XAF)"
            type="number"
            min={0}
            value={minPriceXaf}
            onChange={(e) => setMinPriceXaf(e.target.value)}
            placeholder="0"
          />

          <Input
            label="Prix max (XAF)"
            type="number"
            min={0}
            value={maxPriceXaf}
            onChange={(e) => setMaxPriceXaf(e.target.value)}
            placeholder="300000"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-gold)]"
              />
              <span>En stock réel uniquement</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={realPhotosOnly}
                onChange={(e) => setRealPhotosOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-gold)]"
              />
              <span>Photos réelles uniquement</span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setColor("");
              setSize("");
              setMinPriceXaf("");
              setMaxPriceXaf("");
              setInStockOnly(false);
              setRealPhotosOnly(false);
              setVisualHex(null);
            }}
            className="inline-flex items-center gap-1.5 font-medium text-[var(--color-gold-text)] hover:underline cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Réinitialiser les filtres
          </button>
        </div>

        {visualHex && (
          <div className="flex items-center gap-2.5 rounded-lg border border-[var(--color-gold-border)] bg-[var(--color-gold-soft)] px-3.5 py-2 text-xs">
            <span
              className="h-4 w-4 rounded-full border border-white/40"
              style={{ backgroundColor: visualHex }}
            />
            <span>
              Résultats classés par proximité visuelle avec la teinte dominante{" "}
              <strong className="font-mono">{visualHex}</strong>.
            </span>
          </div>
        )}
      </Card>

      {/* Results Grid */}
      {loading ? (
        <ZapataLoader label="Recherche dans le catalogue PostgreSQL…" />
      ) : results.length === 0 ? (
        <Card variant="elevated" className="p-8 text-center">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-fg)]">
            Aucun résultat trouvé
          </h2>
          <p className="mt-2 text-sm text-[var(--color-fg-muted)]">
            Essayez d&apos;élargir vos filtres ou interrogez l&apos;assistant
            ZAPATA en bas à droite pour une demande spéciale.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-fg-muted)]">
            {results.length} pièce(s) trouvée(s)
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {results.map((item) => (
              <Card
                key={item.id}
                variant={item.isAiGenerated ? "default" : "luxury"}
                className="group flex flex-col overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--color-gold-border)] hover:shadow-[var(--shadow-elevated)]"
              >
                {item.imageUrl && (
                  <Link
                    href={`/produit/${item.slug}`}
                    className="relative block aspect-[4/5] overflow-hidden bg-[var(--color-bg-subtle)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
                      {item.isAiGenerated ? (
                        <Badge variant="illustrative" className="backdrop-blur-md px-2 py-0.5 text-[9px] sm:px-2.5 sm:py-1 sm:text-[10px]">
                          <Sparkles className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
                          Visuel illustratif
                        </Badge>
                      ) : (
                        <Badge variant="success" className="backdrop-blur-md px-2 py-0.5 text-[9px] sm:px-2.5 sm:py-1 sm:text-[10px]">
                          <CheckCircle2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" aria-hidden="true" />
                          Photo réelle
                        </Badge>
                      )}
                    </div>
                  </Link>
                )}

                <div className="flex flex-1 flex-col p-3 sm:p-5">
                  <CardHeader className="mb-1.5 sm:mb-2">
                    <span className="truncate text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--color-camel)] sm:text-[11px]">
                      {item.brand}
                    </span>
                    <CardTitle className="line-clamp-2 text-sm sm:text-lg">
                      <Link
                        href={`/produit/${item.slug}`}
                        className="hover:text-[var(--color-gold-text)]"
                      >
                        {item.name}
                      </Link>
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-2">
                    {item.matchReason && (
                      <p className="text-[11px] text-[var(--color-gold-text)]">
                        {item.matchReason}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {item.colors.map((c) => (
                        <span
                          key={c.name}
                          title={c.name}
                          className="h-3.5 w-3.5 rounded-full border border-white/25 sm:h-4 sm:w-4"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </CardContent>

                  <CardFooter className="mt-3 pt-2.5 text-[11px] sm:mt-4 sm:pt-3 sm:text-xs">
                    <span className="font-semibold text-[var(--color-gold-text)]">
                      {item.minPriceXaf && item.minPriceXaf > 0
                        ? formatPrice(item.minPriceXaf, currency, locale)
                        : "Sur demande"}
                    </span>
                    <span className="text-[var(--color-fg-muted)]">
                      Stock : {item.totalAvailableStock}
                    </span>
                  </CardFooter>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
