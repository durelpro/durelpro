import { enDictionary } from "./en";
import { frDictionary } from "./fr";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Dictionary,
  type Locale,
} from "./types";

const DICTIONARIES: Record<Locale, Dictionary> = {
  fr: frDictionary,
  en: enDictionary,
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "fr" || value === "en";
}

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export { DEFAULT_LOCALE, SUPPORTED_LOCALES };
export type { Dictionary, Locale };
