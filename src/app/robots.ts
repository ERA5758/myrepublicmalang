import type { MetadataRoute } from 'next';

// Domain kanonis situs. JANGAN pakai process.env.VERCEL_URL — nilainya adalah
// host deployment vercel.app, bukan domain sendiri.
const siteUrl = 'https://myrepublicpasangbaru.my.id';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
