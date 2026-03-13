import React, { createContext, useContext, useMemo, useState } from 'react';
import { TRANSLATIONS, type Locale } from '@/locales/translations';

type LocaleState = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
};

const LocaleContext = createContext<LocaleState | null>(null);

const STORAGE_KEY = 'plateshare.locale';

export type { Locale };

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'hi' ? 'hi' : 'en';
  });

  const setLocale: LocaleState['setLocale'] = (l) => {
    setLocaleState(l);
    localStorage.setItem(STORAGE_KEY, l);
    document.documentElement.lang = l;
  };

  const value = useMemo<LocaleState>(
    () => ({
      locale,
      setLocale,
      t: (key: string) => TRANSLATIONS[locale][key] ?? TRANSLATIONS.en[key] ?? key,
    }),
    [locale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}
