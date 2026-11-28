export type ThemeMode = "dark" | "light" | "promo";

export const THEME_MODES: readonly ThemeMode[] = [
  "dark",
  "light",
  "promo",
] as const;

export const THEME_STORAGE_KEY = "zapata-theme";

export function isThemeMode(value: string | null | undefined): value is ThemeMode {
  return value === "dark" || value === "light" || value === "promo";
}
