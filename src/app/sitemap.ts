import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['en', 'zh-TW'].map((locale) => ({
    url: new URL(`/${locale}`, siteUrl()).href,
    alternates: {
      languages: { en: new URL('/en', siteUrl()).href, 'zh-TW': new URL('/zh-TW', siteUrl()).href },
    },
  }));
}
