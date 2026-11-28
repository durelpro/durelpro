import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, getDictionary, isLocale } from "@/lib/i18n";

describe("i18n foundation (FR primary, EN ready)", () => {
  it("defaults to French", () => {
    expect(DEFAULT_LOCALE).toBe("fr");
    const fr = getDictionary();
    expect(fr.hero.titleLine1).toBe("L'Or dans");
    expect(fr.nav.catalogue).toBe("Catalogue");
  });

  it("provides full English dictionary", () => {
    const en = getDictionary("en");
    expect(en.hero.titleLine1).toBe("Gold in");
    expect(en.nav.catalogue).toBe("Catalog");
  });

  it("validates supported locales", () => {
    expect(isLocale("fr")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("es")).toBe(false);
    expect(isLocale(null)).toBe(false);
  });
});
