import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/anek-latin/wght.css';
import '@fontsource-variable/anek-bangla/wght.css';
import '@fontsource-variable/anek-devanagari/wght.css';
import '@/app/globals.css';
import { BASE, DETAILS } from '@/content/details';
import { LANGS, type Content, type Lang } from '@/content/types';
import { PREFLIGHT } from '@/lib/preflight';

/** The <html> of every language. */
export function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREFLIGHT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

export const viewport: Viewport = { themeColor: '#fdb91c', width: 'device-width', initialScale: 1 };

export function metaFor(t: Content, lang: Lang): Metadata {
  const url = DETAILS.siteUrl;
  const href = LANGS.find((l) => l.id === lang)!.href;
  return {
    title: t.meta.title,
    description: t.meta.description,
    metadataBase: new URL(BASE),
    // Until the real domain is set, this is a demo: keep it out of search results.
    ...(!url && { robots: { index: false, follow: false } }),
    // The picture WhatsApp, Facebook and others show with the link.
    openGraph: {
      title: t.meta.title,
      description: t.meta.description,
      url: href,
      type: 'website',
      siteName: 'Amanecer Foundation',
      locale: `${lang}_IN`,
      images: [{ url: '/images/share.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'Amanecer Foundation' }],
    },
    twitter: { card: 'summary_large_image' },
    ...(url && {
      alternates: {
        canonical: href,
        languages: { ...Object.fromEntries(LANGS.map((l) => [l.id, l.href])), 'x-default': '/' },
      },
    }),
  };
}
