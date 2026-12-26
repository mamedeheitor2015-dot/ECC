import type { MetadataRoute } from 'next';
import { siteUrl } from '@/content/empresa';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, priority: 1 },
    { url: `${siteUrl}/privacidade`, priority: 0.2 }
  ];
}
