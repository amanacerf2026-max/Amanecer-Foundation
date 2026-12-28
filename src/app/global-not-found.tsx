import type { Metadata } from 'next';
import { Shell } from '@/components/Shell';

export const metadata: Metadata = { title: 'Page not found | Amanecer Foundation' };

const LINES = [
  { lang: 'en', href: '/', text: 'This page does not exist.', go: 'Go to the home page' },
  { lang: 'bn', href: '/bn/', text: 'এই পাতাটি নেই।', go: 'মূল পাতায় যান' },
  { lang: 'hi', href: '/hi/', text: 'यह पेज मौजूद नहीं है।', go: 'मुख्य पेज पर जाएँ' },
];

export default function NotFound() {
  return (
    <Shell lang="en">
      <main className="wrap grid min-h-svh content-center gap-10 py-16">
       
        <img src="/images/logo.webp" width={720} height={504} alt="Amanecer Foundation" className="w-44" />
        {LINES.map((l, i) => {
          const H = i ? 'h2' : 'h1';
          return (
            <div key={l.lang} lang={l.lang}>
              <H className="t-sub">{l.text}</H>
              <a className="link text-green" href={l.href}>{l.go}</a>
            </div>
          );
        })}
      </main>
    </Shell>
  );
}
