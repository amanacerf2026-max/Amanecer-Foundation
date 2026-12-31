export type Lang = 'en' | 'bn' | 'hi';

export const LANGS: { id: Lang; label: string; href: string }[] = [
  { id: 'en', label: 'English', href: '/' },
  { id: 'bn', label: 'বাংলা', href: '/bn/' },
  { id: 'hi', label: 'हिन्दी', href: '/hi/' },
];

type Pair = { title: string; text: string };

export type Content = {
  meta: { title: string; description: string };
  skip: string;
  home: string;
  language: string;
  menu: { open: string; close: string; label: string };
  nav: { about: string; help: string; how: string; schools: string; directors: string; gallery: string; contact: string };
  dawn: {
    title: string;
    lead: string;
    primary: string;
    secondary: string;
    name: Pair;
    schools: Pair;
    alt: string;
  };
  about: {
    title: string;
    lead: string;
    story: Pair & { more: string };
    section8: Pair;
    registration: { cin: string; darpan: string; a12: string; g80: string };
  };
  room: { title: string; lead: string; label: string; alt: string; steps: Pair[] };
  skills: { title: string; lead: string; list: string[] };
  how: { title: string; steps: Pair[]; money: Pair };
  schools: { title: string; lead: string; now: Pair; next: Pair; all: string; filter: string; states: Record<'wb' | 'od' | 'tr', string>; count: Record<'wb' | 'od' | 'tr' | 'all', string> };
  directors: { title: string; role: string; portrait: string };
  gallery: { title: string };
  questions: { title: string; list: Pair[] };
  contact: {
    title: string;
    who: Pair[];
    pending: string;
    portal: string;
    newTab: string;
    labels: { address: string; phone: string; email: string; whatsapp: string };
  };
  footer: { note: string; source: string };
};
