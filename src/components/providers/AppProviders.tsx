"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import {
  DEFAULT_LOCALE,
  getDictionary,
  isLocale,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";
import {
  isSupportedCurrency,
  type SupportedCurrency,
} from "@/lib/currency";
import { isThemeMode, THEME_STORAGE_KEY, type ThemeMode } from "@/lib/theme";
import { ToastProvider } from "@/components/ui/Toast";

const LOCALE_STORAGE_KEY = "zapata-locale";
const CURRENCY_STORAGE_KEY = "zapata-currency";

interface PreferencesContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  locale: Locale;
  setLocale: (locale: Locale) => void;
  currency: SupportedCurrency;
  setCurrency: (currency: SupportedCurrency) => void;
  dict: Dictionary;
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function AppProviders({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [currency, setCurrencyState] = useState<SupportedCurrency>("XAF");

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isThemeMode(savedTheme)) {
        setThemeState(savedTheme);
        document.documentElement.dataset.theme = savedTheme;
      } else {
        document.documentElement.dataset.theme = "dark";
      }

      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isLocale(savedLocale)) {
        setLocaleState(savedLocale);
        document.documentElement.lang = savedLocale;
      }

      const savedCurrency = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (savedCurrency && isSupportedCurrency(savedCurrency)) {
        setCurrencyState(savedCurrency);
      }
    } catch {
      // Storage may be unavailable in restricted contexts
    }
  }, []);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    document.documentElement.lang = nextLocale;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setCurrency = useCallback((nextCurrency: SupportedCurrency) => {
    setCurrencyState(nextCurrency);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, nextCurrency);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const dict = useMemo(() => getDictionary(locale), [locale]);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      locale,
      setLocale,
      currency,
      setCurrency,
      dict,
    }),
    [theme, setTheme, locale, setLocale, currency, setCurrency, dict]
  );

  return (
    <MotionConfig reducedMotion="user">
      <PreferencesContext.Provider value={value}>
        <ToastProvider>{children}</ToastProvider>
      </PreferencesContext.Provider>
    </MotionConfig>
  );
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("usePreferences must be used within AppProviders");
  }
  return ctx;
}
