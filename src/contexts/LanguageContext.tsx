'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_LANG, LANGUAGES, LANG_STORAGE_KEY, type LangCode } from '@/lib/i18n/languages';
import { detectInitialLang, readCountryCookie } from '@/lib/i18n/region';
import { translate, type TranslationKey } from '@/lib/i18n/dictionaries';

interface LanguageContextValue {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Always start in English so server and first client render match; the saved choice is applied after mount.
  const [lang, setLangState] = useState<LangCode>(DEFAULT_LANG);

  useEffect(() => {
    try {
      const initial = detectInitialLang({
        saved: localStorage.getItem(LANG_STORAGE_KEY),
        browserLanguages: navigator.languages?.length ? navigator.languages : [navigator.language],
        country: readCountryCookie(document.cookie),
      });
      if (initial !== DEFAULT_LANG) setLangState(initial);
    } catch { /* storage unavailable: stay on the default language */ }
  }, []);

  useEffect(() => {
    document.documentElement.lang = LANGUAGES.find((l) => l.code === lang)?.htmlLang ?? DEFAULT_LANG;
  }, [lang]);

  const setLang = useCallback((next: LangCode) => {
    setLangState(next);
    try { localStorage.setItem(LANG_STORAGE_KEY, next); } catch { /* ignore */ }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({ lang, setLang, t: (key, vars) => translate(lang, key, vars) }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

/** Like useLanguage, but falls back to English outside a LanguageProvider (static renders, tests, previews). */
export function useLang(): { lang: LangCode; t: LanguageContextValue['t'] } {
  const ctx = useContext(LanguageContext);
  return ctx ?? { lang: DEFAULT_LANG, t: (key, vars) => translate(DEFAULT_LANG, key, vars) };
}
