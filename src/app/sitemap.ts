import type { MetadataRoute } from 'next';
import { BASE } from '@/content/details';
import { LANGS } from '@/content/types';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const languages = { ...Object.fromEntries(LANGS.map((l) => [l.id, BASE + l.href])), 'x-default': `${BASE}/` };
  return LANGS.map((l) => ({ url: BASE + l.href, lastModified: new Date(), alternates: { languages } }));
}
