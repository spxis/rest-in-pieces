import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { type Speaker, speaker, type UiLocale } from './speaker.ts';
import { readStoredLocale, resolveUiLocale } from './uiLocale.ts';

const Context = createContext<Speaker>(speaker('en'));

export function initialUiLocale(): UiLocale {
  return resolveUiLocale({
    search: window.location.search,
    stored: readStoredLocale(),
    languages: [navigator.language],
  });
}

/** Speaks the page's language, which the header's language picker changes and remembers. */
export function LocaleProvider({ initial, children }: { initial?: UiLocale; children: ReactNode }) {
  const [locale, setLocale] = useState<UiLocale>(() => initial ?? initialUiLocale());
  useEffect(() => {
    const change = (event: Event) => setLocale((event as CustomEvent<{ lang: UiLocale }>).detail.lang);
    document.addEventListener('kazoku-languagechange', change);
    return () => document.removeEventListener('kazoku-languagechange', change);
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const value = useMemo(() => speaker(locale), [locale]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useSpeaker = () => useContext(Context);
