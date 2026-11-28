import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AUDITED_ARTICLES } from "@/config/site";

const root = process.cwd();

describe("PWA, Brand assets & Audited /articles integrity", () => {
  it("provides valid PWA manifest with icons and French metadata", () => {
    const manifestPath = path.join(root, "public", "manifest.webmanifest");
    expect(existsSync(manifestPath)).toBe(true);
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      name: string;
      lang: string;
      display: string;
      icons: Array<{ src: string }>;
    };
    expect(manifest.name).toContain("ZAPATA");
    expect(manifest.lang).toBe("fr");
    expect(manifest.display).toBe("standalone");
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  });

  it("includes service worker, favicon, and all required logo variants", () => {
    const requiredFiles = [
      "public/sw.js",
      "public/favicon.svg",
      "public/favicon-32x32.png",
      "public/icons/icon-192.svg",
      "public/icons/icon-512.svg",
      "public/icons/icon-192.png",
      "public/icons/icon-512.png",
      "public/brand/zapata-logo-gold.svg",
      "public/brand/zapata-logo-white.svg",
      "public/brand/zapata-logo-black.svg",
      "public/brand/zapata-logo-monochrome.svg",
      "public/brand/zapata-monogram-gold.svg",
      "docs/design-system.md",
      "docs/AUDIT.md",
      "docs/PLAN.md",
      "docs/risks.md",
    ];

    for (const relPath of requiredFiles) {
      expect(existsSync(path.join(root, relPath)), `Missing ${relPath}`).toBe(
        true
      );
    }
  });

  it("preserves all 10 audited original files in /articles", () => {
    expect(AUDITED_ARTICLES).toHaveLength(10);
    for (const item of AUDITED_ARTICLES) {
      const fullPath = path.join(root, item.sourceFile);
      expect(existsSync(fullPath), `Missing original ${item.sourceFile}`).toBe(
        true
      );
      expect(item.isAiGenerated).toBe(false);
    }
  });
});
