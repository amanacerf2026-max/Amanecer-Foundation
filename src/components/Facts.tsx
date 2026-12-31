import { BASE, DETAILS as d, DIRECTORS } from '@/content/details';
import { LANGS, type Content, type Lang } from '@/content/types';

/** The same facts as the page, in the form search engines read (schema.org). Say nothing here that the page does not say. */
export function Facts({ t, lang }: { t: Content; lang: Lang }) {
  const url = BASE + LANGS.find((l) => l.id === lang)!.href;
  const org = `${BASE}/#organization`;
  const social = [d.facebook, d.instagram, d.linkedin, d.youtube].filter(Boolean);
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NGO',
        '@id': org,
        name: 'Amanecer Foundation',
        url: `${BASE}/`,
        logo: `${BASE}/images/logo.webp`,
        image: `${BASE}/images/share.jpg`,
        description: t.meta.description,
        foundingDate: '2026-12-14',
        email: d.email,
        telephone: d.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: d.address.street,
          addressLocality: d.address.city,
          addressRegion: d.address.state,
          postalCode: d.address.pin,
          addressCountry: 'IN',
        },
        areaServed: ['West Bengal', 'Odisha', 'Tripura'].map((name) => ({ '@type': 'State', name })),
        member: DIRECTORS.map((p) => ({ '@type': 'Person', name: p.name, jobTitle: 'Director', image: BASE + p.photo })),
        ...(social.length && { sameAs: social }),
      },
      { '@type': 'WebSite', '@id': `${BASE}/#website`, name: 'Amanecer Foundation', url: `${BASE}/`, inLanguage: LANGS.map((l) => l.id), publisher: { '@id': org } },
      {
        '@type': 'FAQPage',
        '@id': `${url}#questions`,
        url,
        inLanguage: lang,
        isPartOf: { '@id': `${BASE}/#website` },
        about: { '@id': org },
        mainEntity: t.questions.list.map((q) => ({ '@type': 'Question', name: q.title, acceptedAnswer: { '@type': 'Answer', text: q.text } })),
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
