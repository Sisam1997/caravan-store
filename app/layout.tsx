import './globals.css';
import type { Metadata } from 'next';

const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: {
    default: 'Caravan Store',
    template: '%s | Caravan Store',
  },
  description: 'Caravan storefront for premium fashion, accessories, and lifestyle products with secure checkout and fast delivery.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Caravan Store',
    description: 'Premium storefront with secure checkout, fast browsing, and an admin-managed catalog.',
    url: base,
    siteName: 'Caravan Store',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Caravan Store',
    description: 'Premium storefront with secure checkout and fast delivery.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
