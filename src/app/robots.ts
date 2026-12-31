import type { MetadataRoute } from 'next';
import { BASE, DETAILS } from '@/content/details';

export const dynamic = 'force-static';

/** Every search engine and AI assistant may read the site. A page is kept out with "noindex" (see Shell.tsx), not here. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/' }, ...(DETAILS.siteUrl && { sitemap: `${BASE}/sitemap.xml` }) };
}
