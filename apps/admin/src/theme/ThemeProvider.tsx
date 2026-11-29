import React, { createContext, useContext, useEffect, useState } from 'react';
import type { TenantAccentTheme } from '@tezgah/contracts';

export type ThemePreference = 'light' | 'dark' | 'system';
export const THEME_STORAGE_KEY = 'tezgah:admin:theme';

interface ThemeContextValue {
  themePreference: ThemePreference;
  resolvedTheme: 'light' | 'dark';
  tenantAccent: TenantAccentTheme;
  setThemePreference: (pref: ThemePreference) => void;
  setTenantAccent: (accent: TenantAccentTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themePreference: 'light',
  resolvedTheme: 'light',
  tenantAccent: 'navy',
  setThemePreference: () => undefined,
  setTenantAccent: () => undefined,
});

function readInitialThemePreference(): ThemePreference {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // ignore
  }
  return 'light';
}

function resolveSystemTheme(): 'light' | 'dark' {
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function ThemeProvider({
  children,
  initialTheme,
}: {
  children: React.ReactNode;
  initialTheme?: ThemePreference;
}): React.JSX.Element {
  const [themePreference, setThemePrefState] = useState<ThemePreference>(
    () => initialTheme ?? readInitialThemePreference(),
  );
  const [tenantAccent, setTenantAccentState] = useState<TenantAccentTheme>('navy');

  const resolvedTheme: 'light' | 'dark' =
    themePreference === 'system' ? resolveSystemTheme() : themePreference;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', resolvedTheme);
      document.documentElement.setAttribute('data-tenant-theme', tenantAccent);
    }
  }, [resolvedTheme, tenantAccent]);

  const setThemePreference = (next: ThemePreference): void => {
    setThemePrefState(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // ignore
      }
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        themePreference,
        resolvedTheme,
        tenantAccent,
        setThemePreference,
        setTenantAccent: setTenantAccentState,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
