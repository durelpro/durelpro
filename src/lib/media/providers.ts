export type ImageProviderName =
  | "gemini"
  | "openai"
  | "replicate"
  | "fal"
  | "stability"
  | "procedural";

export type PresentationMode =
  | "footwear-pedestal"
  | "hanger"
  | "invisible-mannequin"
  | "flat-lay";

export interface ImageGenerationRequest {
  readonly id: string;
  readonly filename: string;
  readonly modelName: string;
  readonly brand: string;
  readonly categorySlug: string;
  readonly presentationMode: PresentationMode;
  readonly prompt: string;
  readonly palette: readonly [string, string, string];
  readonly silhouette:
    | "boubou"
    | "suit"
    | "dress"
    | "hoodie"
    | "perfume"
    | "watch"
    | "boot"
    | "bag";
}

export interface ImageGenerationResult {
  readonly providerUsed: ImageProviderName;
  readonly extension: "svg" | "png" | "webp";
  readonly buffer: Buffer;
  readonly isAiGenerated: true;
  readonly note: string;
}

export interface ImageGenerationProvider {
  readonly name: ImageProviderName;
  readonly requiredEnvVars: readonly string[];
  isConfigured(): boolean;
  generate(request: ImageGenerationRequest): Promise<ImageGenerationResult>;
}

function hasEnv(keys: readonly string[]): boolean {
  return keys.every(
    (key) => typeof process.env[key] === "string" && process.env[key]!.trim().length > 0
  );
}

function buildProceduralEditorialSvg(req: ImageGenerationRequest): string {
  const [primary, accent, highlight] = req.palette;

  const silhouetteMarkup: Record<ImageGenerationRequest["silhouette"], string> = {
    boubou: `
      <path d="M240 165 L320 140 L355 170 L390 140 L470 165 L525 320 L460 345 L445 270 L445 640 L265 640 L265 270 L250 345 L185 320 Z" fill="${primary}" stroke="${accent}" stroke-width="2.5"/>
      <path d="M355 170 L355 340 M332 200 L355 224 L378 200 M332 246 L355 270 L378 246 M332 292 L355 316 L378 292" stroke="${accent}" stroke-width="2.5" fill="none"/>
      <rect x="295" y="138" width="120" height="8" rx="4" fill="${accent}" opacity="0.6"/>
    `,
    suit: `
      <path d="M255 155 L325 135 L355 190 L385 135 L455 155 L495 360 L452 368 L432 250 L432 625 L362 625 L355 350 L348 625 L278 625 L278 250 L258 368 L215 360 Z" fill="${primary}" stroke="${accent}" stroke-width="2"/>
      <path d="M325 135 L355 265 L385 135" fill="none" stroke="${accent}" stroke-width="2.5"/>
      <circle cx="342" cy="305" r="4" fill="${accent}"/><circle cx="368" cy="305" r="4" fill="${accent}"/>
      <circle cx="342" cy="340" r="4" fill="${accent}"/><circle cx="368" cy="340" r="4" fill="${accent}"/>
      <rect x="392" y="218" width="26" height="4" fill="${highlight}"/>
    `,
    dress: `
      <path d="M300 155 L335 155 L355 205 L375 155 L410 155 L425 275 L485 645 Q355 680 225 645 L285 275 Z" fill="${primary}" stroke="${accent}" stroke-width="2.2"/>
      <path d="M292 275 Q355 305 418 275" stroke="${accent}" stroke-width="3" fill="none"/>
      <path d="M312 325 Q355 470 330 650 M398 325 Q355 470 380 650" stroke="${highlight}" stroke-width="1.4" opacity="0.55" fill="none"/>
    `,
    hoodie: `
      <path d="M250 205 Q355 125 460 205 L520 380 L465 395 L440 285 L440 595 L270 595 L270 285 L245 395 L190 380 Z" fill="${primary}" stroke="${accent}" stroke-width="2.2"/>
      <path d="M305 182 Q355 145 405 182 Q355 232 305 182 Z" fill="#09090B" stroke="${accent}" stroke-width="2"/>
      <path d="M338 220 L338 282 M372 220 L372 282" stroke="${accent}" stroke-width="2.5"/>
      <rect x="305" y="455" width="100" height="72" rx="12" fill="none" stroke="${accent}" stroke-opacity="0.55" stroke-width="2"/>
      <path d="M336 330 H374 L370 337 H351 L373 356 L374 364 H336 L340 357 H359 L337 338 Z" fill="${accent}"/>
    `,
    perfume: `
      <rect x="315" y="185" width="80" height="62" rx="8" fill="${accent}"/>
      <rect x="335" y="247" width="40" height="28" fill="${highlight}"/>
      <rect x="245" y="275" width="220" height="310" rx="22" fill="${primary}" stroke="${accent}" stroke-width="3"/>
      <rect x="278" y="345" width="154" height="150" rx="8" fill="#09090B" stroke="${accent}" stroke-width="1.5"/>
      <text x="355" y="405" text-anchor="middle" fill="${accent}" font-family="Georgia, serif" font-size="22" letter-spacing="5">ZAPATA</text>
      <text x="355" y="438" text-anchor="middle" fill="${highlight}" font-family="system-ui, sans-serif" font-size="11" letter-spacing="4">OUD · CAMEROUN</text>
      <text x="355" y="468" text-anchor="middle" fill="#B8B0A2" font-family="system-ui, sans-serif" font-size="10" letter-spacing="3">EAU DE PARFUM · 100 ML</text>
    `,
    watch: `
      <rect x="315" y="135" width="80" height="135" rx="10" fill="${primary}" stroke="${accent}" stroke-width="2"/>
      <rect x="315" y="510" width="80" height="135" rx="10" fill="${primary}" stroke="${accent}" stroke-width="2"/>
      <circle cx="355" cy="390" r="132" fill="#09090B" stroke="${accent}" stroke-width="8"/>
      <circle cx="355" cy="390" r="112" fill="${primary}" stroke="${highlight}" stroke-opacity="0.5" stroke-width="1.5"/>
      <circle cx="355" cy="390" r="8" fill="${accent}"/>
      <line x1="355" y1="390" x2="355" y2="305" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      <line x1="355" y1="390" x2="418" y2="355" stroke="${highlight}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="322" cy="422" r="22" fill="none" stroke="${accent}" stroke-opacity="0.6" stroke-width="1.5"/>
      <circle cx="388" cy="422" r="22" fill="none" stroke="${accent}" stroke-opacity="0.6" stroke-width="1.5"/>
      <text x="355" y="348" text-anchor="middle" fill="${accent}" font-family="Georgia, serif" font-size="14" letter-spacing="4">ZAPATA</text>
    `,
    boot: `
      <path d="M275 185 L395 185 L408 380 Q435 420 535 455 Q565 468 560 515 L235 515 L245 435 Z" fill="${primary}" stroke="${accent}" stroke-width="2.5"/>
      <path d="M232 515 H564 V548 H232 Z" fill="#09090B" stroke="${accent}" stroke-width="2"/>
      <rect x="298" y="230" width="66" height="132" rx="18" fill="#09090B" stroke="${accent}" stroke-opacity="0.5" stroke-width="2"/>
      <path d="M275 185 Q288 158 308 185" fill="none" stroke="${accent}" stroke-width="3"/>
    `,
    bag: `
      <path d="M295 270 Q355 160 415 270" fill="none" stroke="${accent}" stroke-width="6"/>
      <rect x="205" y="270" width="300" height="275" rx="20" fill="${primary}" stroke="${accent}" stroke-width="3"/>
      <path d="M205 355 Q355 405 505 355" fill="none" stroke="${accent}" stroke-width="2.5"/>
      <rect x="335" y="365" width="40" height="46" rx="6" fill="${accent}"/>
      <path d="M355 379 L362 388 L355 397 L348 388 Z" fill="#09090B"/>
    `,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 710 800" width="710" height="800" fill="none">
  <defs>
    <radialGradient id="studioBg-${req.id}" cx="50%" cy="38%" r="65%">
      <stop offset="0%" stop-color="#1E1B18"/>
      <stop offset="60%" stop-color="#0E0E11"/>
      <stop offset="100%" stop-color="#070709"/>
    </radialGradient>
    <radialGradient id="floorGlow-${req.id}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="710" height="800" fill="url(#studioBg-${req.id})"/>
  <rect x="22" y="22" width="666" height="756" rx="18" stroke="${accent}" stroke-opacity="0.24" stroke-width="1.2"/>
  <ellipse cx="355" cy="655" rx="220" ry="42" fill="url(#floorGlow-${req.id})"/>
  ${silhouetteMarkup[req.silhouette]}
  <text x="52" y="68" fill="${accent}" font-family="system-ui, sans-serif" font-size="13" font-weight="600" letter-spacing="4">ZAPATA SHOP · STUDIO</text>
  <rect x="478" y="46" width="182" height="32" rx="6" fill="#14213D" stroke="${accent}" stroke-opacity="0.5"/>
  <text x="569" y="67" text-anchor="middle" fill="#F6F2EA" font-family="system-ui, sans-serif" font-size="11" font-weight="600" letter-spacing="2">VISUEL ILLUSTRATIF</text>
  <text x="355" y="726" text-anchor="middle" fill="#F6F2EA" font-family="Georgia, serif" font-size="24" font-weight="600">${req.modelName.replace(/&/g, "&amp;")}</text>
  <text x="355" y="754" text-anchor="middle" fill="${accent}" font-family="system-ui, sans-serif" font-size="12" letter-spacing="4">${req.brand.toUpperCase()} · ${req.categorySlug.toUpperCase()}</text>
</svg>
`;
}

async function fetchBinary(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} while downloading generated asset.`);
  }
  return Buffer.from(await res.arrayBuffer());
}

export const IMAGE_PROVIDERS: Record<ImageProviderName, ImageGenerationProvider> = {
  gemini: {
    name: "gemini",
    requiredEnvVars: ["GEMINI_API_KEY"],
    isConfigured: () => hasEnv(["GEMINI_API_KEY"]),
    async generate(request) {
      if (!this.isConfigured()) {
        throw new Error("GEMINI_API_KEY manquante pour le fournisseur Gemini / Imagen.");
      }
      const apiKey = process.env.GEMINI_API_KEY!;
      const model = process.env.GEMINI_IMAGE_MODEL || "imagen-3.0-generate-002";
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:predict?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instances: [{ prompt: request.prompt }],
            parameters: { sampleCount: 1, aspectRatio: "3:4" },
          }),
        }
      );
      if (!response.ok) {
        throw new Error(`Gemini Imagen API error: HTTP ${response.status}`);
      }
      const payload = (await response.json()) as {
        predictions?: Array<{ bytesBase64Encoded?: string }>;
      };
      const b64 = payload.predictions?.[0]?.bytesBase64Encoded;
      if (!b64) {
        throw new Error("Gemini Imagen returned no image payload.");
      }
      return {
        providerUsed: "gemini",
        extension: "png",
        buffer: Buffer.from(b64, "base64"),
        isAiGenerated: true,
        note: "Image générée via Gemini / Imagen — balisée isAiGenerated = true.",
      };
    },
  },

  openai: {
    name: "openai",
    requiredEnvVars: ["OPENAI_API_KEY"],
    isConfigured: () => hasEnv(["OPENAI_API_KEY"]),
    async generate(request) {
      if (!this.isConfigured()) {
        throw new Error("OPENAI_API_KEY manquante pour OpenAI Images.");
      }
      const response = await fetch("https://api.openai.com/v1/images/generations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY!}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
          prompt: request.prompt,
          size: "1024x1024",
          response_format: "b64_json",
        }),
      });
      if (!response.ok) {
        throw new Error(`OpenAI Images API error: HTTP ${response.status}`);
      }
      const payload = (await response.json()) as {
        data?: Array<{ b64_json?: string; url?: string }>;
      };
      const first = payload.data?.[0];
      const buffer = first?.b64_json
        ? Buffer.from(first.b64_json, "base64")
        : first?.url
          ? await fetchBinary(first.url)
          : null;
      if (!buffer) {
        throw new Error("OpenAI Images returned no image payload.");
      }
      return {
        providerUsed: "openai",
        extension: "png",
        buffer,
        isAiGenerated: true,
        note: "Image générée via OpenAI Images — balisée isAiGenerated = true.",
      };
    },
  },

  replicate: {
    name: "replicate",
    requiredEnvVars: ["REPLICATE_API_TOKEN"],
    isConfigured: () => hasEnv(["REPLICATE_API_TOKEN"]),
    async generate(request) {
      if (!this.isConfigured()) {
        throw new Error("REPLICATE_API_TOKEN manquante pour Replicate.");
      }
      const model = process.env.REPLICATE_IMAGE_MODEL || "black-forest-labs/flux-schnell";
      const response = await fetch(
        `https://api.replicate.com/v1/models/${model}/predictions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.REPLICATE_API_TOKEN!}`,
            Prefer: "wait",
          },
          body: JSON.stringify({ input: { prompt: request.prompt } }),
        }
      );
      if (!response.ok) {
        throw new Error(`Replicate API error: HTTP ${response.status}`);
      }
      const payload = (await response.json()) as { output?: string | string[] };
      const imageUrl = Array.isArray(payload.output)
        ? payload.output[0]
        : payload.output;
      if (!imageUrl) {
        throw new Error("Replicate returned no image output URL.");
      }
      return {
        providerUsed: "replicate",
        extension: "webp",
        buffer: await fetchBinary(imageUrl),
        isAiGenerated: true,
        note: "Image générée via Replicate — balisée isAiGenerated = true.",
      };
    },
  },

  fal: {
    name: "fal",
    requiredEnvVars: ["FAL_KEY"],
    isConfigured: () => hasEnv(["FAL_KEY"]),
    async generate(request) {
      if (!this.isConfigured()) {
        throw new Error("FAL_KEY manquante pour fal.ai.");
      }
      const model = process.env.FAL_IMAGE_MODEL || "fal-ai/flux/schnell";
      const response = await fetch(`https://fal.run/${model}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Key ${process.env.FAL_KEY!}`,
        },
        body: JSON.stringify({ prompt: request.prompt }),
      });
      if (!response.ok) {
        throw new Error(`fal.ai API error: HTTP ${response.status}`);
      }
      const payload = (await response.json()) as {
        images?: Array<{ url?: string }>;
      };
      const imageUrl = payload.images?.[0]?.url;
      if (!imageUrl) {
        throw new Error("fal.ai returned no image URL.");
      }
      return {
        providerUsed: "fal",
        extension: "png",
        buffer: await fetchBinary(imageUrl),
        isAiGenerated: true,
        note: "Image générée via fal.ai — balisée isAiGenerated = true.",
      };
    },
  },

  stability: {
    name: "stability",
    requiredEnvVars: ["STABILITY_API_KEY"],
    isConfigured: () => hasEnv(["STABILITY_API_KEY"]),
    async generate(request) {
      if (!this.isConfigured()) {
        throw new Error("STABILITY_API_KEY manquante pour Stability AI.");
      }
      const form = new FormData();
      form.append("prompt", request.prompt);
      form.append("output_format", "webp");
      const response = await fetch(
        "https://api.stability.ai/v2beta/stable-image/generate/core",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.STABILITY_API_KEY!}`,
            Accept: "image/*",
          },
          body: form,
        }
      );
      if (!response.ok) {
        throw new Error(`Stability AI error: HTTP ${response.status}`);
      }
      return {
        providerUsed: "stability",
        extension: "webp",
        buffer: Buffer.from(await response.arrayBuffer()),
        isAiGenerated: true,
        note: "Image générée via Stability AI — balisée isAiGenerated = true.",
      };
    },
  },

  procedural: {
    name: "procedural",
    requiredEnvVars: [],
    isConfigured: () => true,
    async generate(request: ImageGenerationRequest): Promise<ImageGenerationResult> {
      const svg = buildProceduralEditorialSvg(request);
      return {
        providerUsed: "procedural",
        extension: "svg",
        buffer: Buffer.from(svg, "utf8"),
        isAiGenerated: true,
        note: "Composition studio SVG procédurale (aucune clé API externe requise) — balisée isAiGenerated = true.",
      };
    },
  },
};

export function resolveActiveImageProvider(
  requested?: string
): { provider: ImageGenerationProvider; fellBackToProcedural: boolean; reason?: string } {
  const normalized = (requested ?? process.env.AI_PROVIDER ?? "procedural")
    .trim()
    .toLowerCase() as ImageProviderName;

  if (normalized === "procedural" || !(normalized in IMAGE_PROVIDERS)) {
    return {
      provider: IMAGE_PROVIDERS.procedural,
      fellBackToProcedural: normalized !== "procedural",
      reason:
        normalized !== "procedural"
          ? `Fournisseur "${requested}" non reconnu — repli sur procedural.`
          : undefined,
    };
  }

  const candidate = IMAGE_PROVIDERS[normalized];
  if (!candidate.isConfigured()) {
    return {
      provider: IMAGE_PROVIDERS.procedural,
      fellBackToProcedural: true,
      reason: `Clés manquantes pour ${candidate.name} (${candidate.requiredEnvVars.join(", ")}) — repli automatique sur compositions procédurales.`,
    };
  }

  return { provider: candidate, fellBackToProcedural: false };
}
