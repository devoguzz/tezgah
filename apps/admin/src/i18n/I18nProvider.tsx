import React, { createContext, useContext, useState } from 'react';
import { IntlProvider, useIntl } from 'react-intl';
import type { Locale } from '@tezgah/contracts';
import { trMessages, type MessageKey } from './messages/tr';
import { enMessages } from './messages/en';

export const LOCALE_STORAGE_KEY = 'tezgah:admin:locale';

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: 'tr',
  setLocale: () => undefined,
});

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'tr';
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'tr' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'tr';
}

export function I18nProvider({
  children,
  initialLocale,
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}): React.JSX.Element {
  const [locale, setLocaleState] = useState<Locale>(() => initialLocale ?? readInitialLocale());

  const setLocale = (next: Locale): void => {
    setLocaleState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      document.documentElement.lang = next;
    }
  };

  const messages = locale === 'tr' ? trMessages : enMessages;

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      <IntlProvider locale={locale} defaultLocale="tr" messages={messages}>
        {children}
      </IntlProvider>
    </LocaleContext.Provider>
  );
}

export function useAppLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}

export function useT(): (
  id: MessageKey,
  values?: Record<string, string | number | boolean | Date | null | undefined>,
) => string {
  const intl = useIntl();
  return (id, values) => intl.formatMessage({ id }, values);
}
