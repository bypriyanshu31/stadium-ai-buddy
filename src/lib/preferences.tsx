// Global preferences: language, accessibility settings.
// Persisted to localStorage after hydration to avoid SSR mismatch.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Language } from "./i18n";

export interface Preferences {
  language: Language;
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
  wheelchair: boolean;
}

const DEFAULT: Preferences = {
  language: "en",
  highContrast: false,
  largeText: false,
  reducedMotion: false,
  wheelchair: false,
};

interface Ctx {
  prefs: Preferences;
  setPrefs: (p: Partial<Preferences>) => void;
}

const PreferencesContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "stadiumai26.prefs";

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefsState] = useState<Preferences>(DEFAULT);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setPrefsState({ ...DEFAULT, ...JSON.parse(raw) });
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore
    }
    const root = document.documentElement;
    root.classList.toggle("hc", prefs.highContrast);
    root.classList.toggle("lg-text", prefs.largeText);
    root.classList.toggle("reduce-motion", prefs.reducedMotion);
  }, [prefs]);

  const setPrefs = (p: Partial<Preferences>) =>
    setPrefsState((prev) => ({ ...prev, ...p }));

  return (
    <PreferencesContext.Provider value={{ prefs, setPrefs }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences(): Ctx {
  const c = useContext(PreferencesContext);
  if (!c) throw new Error("usePreferences must be used inside PreferencesProvider");
  return c;
}
