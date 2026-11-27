import React, { useEffect } from 'react';
import type { Preview } from '@storybook/react';
import '../src/tokens/tokens.css';

export const StoryLocaleContext = React.createContext<'tr' | 'en'>('tr');

const preview: Preview = {
  initialGlobals: {
    theme: 'light',
    locale: 'tr',
    tenantTheme: 'navy',
    tenantFont: 'sans',
  },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Tezgah Light / Dark Theme',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Açık Tema (Light)' },
          { value: 'dark', title: 'Koyu Tema (Dark)' },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      name: 'Locale',
      description: 'Active UI Language (tr / en)',
      toolbar: {
        icon: 'globe',
        items: [
          { value: 'tr', title: 'Türkçe (tr)' },
          { value: 'en', title: 'English (en)' },
        ],
        dynamicTitle: true,
      },
    },
    tenantTheme: {
      name: 'Tenant Theme',
      description: 'Storefront Tenant Accent Preset',
      toolbar: {
        icon: 'paintbrush',
        items: [
          { value: 'navy', title: 'Navy (Default)' },
          { value: 'slate', title: 'Slate' },
          { value: 'forest', title: 'Forest' },
          { value: 'terracotta', title: 'Terracotta' },
          { value: 'teal', title: 'Teal' },
          { value: 'plum', title: 'Plum' },
        ],
        dynamicTitle: true,
      },
    },
    tenantFont: {
      name: 'Heading Font',
      description: 'Storefront Heading Font Option',
      toolbar: {
        icon: 'paragraph',
        items: [
          { value: 'sans', title: 'IBM Plex Sans' },
          { value: 'fraunces', title: 'Fraunces (Storefront Serif)' },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      viewports: {
        desktop1440: {
          name: 'Desktop 1440px',
          styles: { width: '1440px', height: '900px' },
        },
        laptop1280: {
          name: 'Laptop 1280px',
          styles: { width: '1280px', height: '800px' },
        },
        tablet768: {
          name: 'Tablet 768px',
          styles: { width: '768px', height: '1024px' },
        },
        mobile390: {
          name: 'Mobile 390px',
          styles: { width: '390px', height: '844px' },
        },
      },
    },
    a11y: {
      config: {},
      options: {},
    },
  },
  decorators: [
    (Story, context) => {
      const theme = (context.globals['theme'] as 'light' | 'dark' | undefined) ?? 'light';
      const locale = (context.globals['locale'] as 'tr' | 'en' | undefined) ?? 'tr';
      const tenantTheme = (context.globals['tenantTheme'] as string | undefined) ?? 'navy';
      const tenantFont = (context.globals['tenantFont'] as string | undefined) ?? 'sans';

      useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.setAttribute('data-tenant-theme', tenantTheme);
        document.documentElement.setAttribute('data-tenant-font', tenantFont);
        document.documentElement.lang = locale;
      }, [theme, locale, tenantTheme, tenantFont]);

      return (
        <StoryLocaleContext.Provider value={locale}>
          <div
            data-theme={theme}
            data-tenant-theme={tenantTheme}
            data-tenant-font={tenantFont}
            className="min-h-screen bg-[var(--tz-bg-canvas)] text-[var(--tz-text-primary)] p-[var(--tz-space-6)]"
          >
            <Story />
          </div>
        </StoryLocaleContext.Provider>
      );
    },
  ],
};

export default preview;
