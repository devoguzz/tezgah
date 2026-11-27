import React from 'react';

export const metadata = {
  title: 'Tezgah Storefront',
  description: 'Çok kiracılı sipariş, stok ve ödeme platformu mağaza vitrini',
};

export default function RootLayout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
