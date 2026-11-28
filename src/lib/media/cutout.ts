export type CutoutProviderName = "removebg" | "photoroom" | "none";

export interface CutoutPreparationAssessment {
  readonly eligible: boolean;
  readonly backgroundProfile: "studio-clean" | "outdoor-or-busy" | "vector-illustrative";
  readonly recommendedProvider: CutoutProviderName;
  readonly reason: string;
}

export interface CutoutProvider {
  readonly name: Exclude<CutoutProviderName, "none">;
  readonly requiredEnvVars: readonly string[];
  isConfigured(): boolean;
  removeBackground(imageBuffer: Buffer, filename: string): Promise<Buffer>;
}

function isEnvPresent(key: string): boolean {
  return typeof process.env[key] === "string" && process.env[key]!.trim().length > 0;
}

export const CUTOUT_PROVIDERS: Record<
  Exclude<CutoutProviderName, "none">,
  CutoutProvider
> = {
  removebg: {
    name: "removebg",
    requiredEnvVars: ["REMOVEBG_API_KEY"],
    isConfigured: () => isEnvPresent("REMOVEBG_API_KEY"),
    async removeBackground(imageBuffer: Buffer, filename: string): Promise<Buffer> {
      if (!this.isConfigured()) {
        throw new Error("REMOVEBG_API_KEY manquante pour le détourage Remove.bg.");
      }
      const form = new FormData();
      form.append(
        "image_file",
        new Blob([new Uint8Array(imageBuffer)], { type: "image/jpeg" }),
        filename
      );
      form.append("size", "auto");
      const res = await fetch("https://api.remove.bg/v1.0/removebg", {
        method: "POST",
        headers: { "X-Api-Key": process.env.REMOVEBG_API_KEY! },
        body: form,
      });
      if (!res.ok) {
        throw new Error(`Remove.bg error: HTTP ${res.status}`);
      }
      return Buffer.from(await res.arrayBuffer());
    },
  },
  photoroom: {
    name: "photoroom",
    requiredEnvVars: ["PHOTOROOM_API_KEY"],
    isConfigured: () => isEnvPresent("PHOTOROOM_API_KEY"),
    async removeBackground(imageBuffer: Buffer, filename: string): Promise<Buffer> {
      if (!this.isConfigured()) {
        throw new Error("PHOTOROOM_API_KEY manquante pour le détourage Photoroom.");
      }
      const form = new FormData();
      form.append(
        "image_file",
        new Blob([new Uint8Array(imageBuffer)], { type: "image/jpeg" }),
        filename
      );
      const res = await fetch("https://sdk.photoroom.com/v1/segment", {
        method: "POST",
        headers: { "x-api-key": process.env.PHOTOROOM_API_KEY! },
        body: form,
      });
      if (!res.ok) {
        throw new Error(`Photoroom error: HTTP ${res.status}`);
      }
      return Buffer.from(await res.arrayBuffer());
    },
  },
};

/**
 * Evaluates whether an asset is a good candidate for background cutout
 * based on provenance, dimensions, and known studio uniformity.
 */
export function assessCutoutReadiness(params: {
  id: string;
  isAiGenerated: boolean;
  width: number;
  height: number;
}): CutoutPreparationAssessment {
  if (params.isAiGenerated) {
    return {
      eligible: false,
      backgroundProfile: "vector-illustrative",
      recommendedProvider: "none",
      reason: "Composition vectorielle studio déjà isolée (détourage inutile).",
    };
  }

  const studioCleanIds = new Set(["art-02", "art-06", "art-07"]);
  const activeProvider: CutoutProviderName = CUTOUT_PROVIDERS.photoroom.isConfigured()
    ? "photoroom"
    : CUTOUT_PROVIDERS.removebg.isConfigured()
      ? "removebg"
      : "none";

  if (studioCleanIds.has(params.id)) {
    return {
      eligible: true,
      backgroundProfile: "studio-clean",
      recommendedProvider: activeProvider,
      reason:
        activeProvider === "none"
          ? "Fond studio homogène prêt pour détourage dès configuration de REMOVEBG_API_KEY ou PHOTOROOM_API_KEY."
          : `Prêt pour détourage automatique via ${activeProvider}.`,
    };
  }

  return {
    eligible: params.width >= 376 && params.height >= 371,
    backgroundProfile: "outdoor-or-busy",
    recommendedProvider: activeProvider,
    reason:
      "Arrière-plan complexe : détourage possible par segmentation IA (Photoroom/Remove.bg) avec validation visuelle recommandée.",
  };
}
