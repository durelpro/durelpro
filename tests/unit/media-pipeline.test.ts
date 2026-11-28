import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  IMAGE_PROVIDERS,
  resolveActiveImageProvider,
} from "@/lib/media/providers";
import {
  assessCutoutReadiness,
  CUTOUT_PROVIDERS,
} from "@/lib/media/cutout";
import {
  getMediaManifestSummary,
  getStorefrontItems,
} from "@/lib/media/manifest";

const root = process.cwd();

describe("Phase 3 media providers & optimization pipeline", () => {
  it("registers all 5 configurable external AI providers plus procedural fallback", () => {
    expect(Object.keys(IMAGE_PROVIDERS).sort()).toEqual([
      "fal",
      "gemini",
      "openai",
      "procedural",
      "replicate",
      "stability",
    ]);
  });

  it("falls back cleanly to procedural when an external provider lacks API keys", () => {
    const resolved = resolveActiveImageProvider("gemini");
    expect(resolved.provider.name).toBe("procedural");
    expect(resolved.fellBackToProcedural).toBe(true);
    expect(resolved.reason).toContain("GEMINI_API_KEY");
  });

  it("preserves all originals, excludes 10 exact duplicates, and generates AVIF/WebP/LQIP for all 18 assets", () => {
    const summary = getMediaManifestSummary();
    expect(summary.originalsPreserved).toBe(true);
    expect(summary.duplicatesExcludedCount).toBe(10);
    expect(summary.totalOptimized).toBe(18);

    const items = getStorefrontItems();
    expect(items).toHaveLength(18);

    // Real owner photos MUST strictly come before any illustrative visuals
    const firstIllustrativeIndex = items.findIndex((i) => i.isAiGenerated);
    expect(firstIllustrativeIndex).toBe(10);
    expect(items.slice(0, 10).every((i) => !i.isAiGenerated)).toBe(true);
    expect(items.slice(10).every((i) => i.isAiGenerated)).toBe(true);

    for (const item of items) {
      expect(existsSync(path.join(root, item.media.sourcePath))).toBe(true);
      expect(existsSync(path.join(root, "public", item.media.webpUrl))).toBe(true);
      expect(existsSync(path.join(root, "public", item.media.avifUrl))).toBe(true);
      expect(item.media.lqipDataUri.startsWith("data:image/webp;base64,")).toBe(
        true
      );
      expect(item.media.avifBytes).toBeGreaterThan(0);
    }
  });

  it("assesses cutout readiness accurately and registers cutout providers", () => {
    expect(Object.keys(CUTOUT_PROVIDERS).sort()).toEqual([
      "photoroom",
      "removebg",
    ]);

    const studioShot = assessCutoutReadiness({
      id: "art-02",
      isAiGenerated: false,
      width: 512,
      height: 450,
    });
    expect(studioShot.eligible).toBe(true);
    expect(studioShot.backgroundProfile).toBe("studio-clean");

    const illustrative = assessCutoutReadiness({
      id: "gen-01",
      isAiGenerated: true,
      width: 710,
      height: 800,
    });
    expect(illustrative.eligible).toBe(false);
    expect(illustrative.backgroundProfile).toBe("vector-illustrative");
  });
});
