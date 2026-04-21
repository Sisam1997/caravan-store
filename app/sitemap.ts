import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  return [
    { url: base, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${base}/payment-success`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.1 },
    { url: `${base}/payment-failure`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.1 },
  ];
}
