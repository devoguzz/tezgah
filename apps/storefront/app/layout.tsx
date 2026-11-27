import React from 'react';
import { CRITICAL_FONT_PRELOAD_HREF } from '@tezgah/ui';

export const metadata = {
  title: 'Tezgah Storefront',
  description: 'Çok kiracılı sipariş, stok ve ödeme platformu mağaza vitrini',
};

export default function RootLayout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <html lang="tr">
      <head>
        <link
          rel="preload"
          as="font"
          type="font/woff2"
          href={CRITICAL_FONT_PRELOAD_HREF}
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
