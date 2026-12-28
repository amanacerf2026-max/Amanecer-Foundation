'use client';

import { useEffect, useRef, useState } from 'react';
import { LANGS, type Content, type Lang } from '@/content/types';

export function Header({ t, lang }: { t: Pick<Content, 'home' | 'language' | 'menu' | 'nav'>; lang: Lang }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  const links = [
    ['#about', t.nav.about],
    ['#help', t.nav.help],
    ['#how', t.nav.how],
    ['#schools', t.nav.schools],
    ['#directors', t.nav.directors],
  ];

  useEffect(() => {
    if (!open) return;
    const page = document.getElementById('page')!;
    const wide = matchMedia('(min-width: 68.75em)');
    const close = () => setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      button.current?.focus();
    };
    // The page behind the menu cannot be scrolled, pressed or reached by keyboard.
    page.inert = true;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', key);
    wide.addEventListener('change', close);
    return () => {
      page.inert = false;
      document.body.style.overflow = '';
      document.removeEventListener('keydown', key);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  const languages = (
    <div className="langs" role="group" aria-label={t.language}>
      {LANGS.map((l) => (
        <a key={l.id} href={l.href} lang={l.id} hrefLang={l.id} aria-current={l.id === lang ? 'true' : undefined}>
          {l.label}
        </a>
      ))}
    </div>
  );

  return (
    <>
      <header className="bar">
        <div className="wrap bar-in">
          <a className="brand" href="#top" aria-label={t.home} onClick={() => setOpen(false)}>
           
            <img src="/images/mark.webp" width={176} height={176} alt="" />
            <span lang="en">Amanecer<br />Foundation</span>
          </a>
          <div className="bar-links">
            {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
            <a className="btn" href="#contact">{t.nav.contact}</a>
            {languages}
          </div>
          <button
            ref={button}
            type="button"
            className="burger"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? t.menu.close : t.menu.open}
            onClick={() => setOpen(!open)}
          >
            <i /><i /><i />
          </button>
        </div>
      </header>
      <div ref={sheet} id="menu" className={open ? 'sheet open' : 'sheet'}>
        <nav aria-label={t.menu.label}>
          {[...links, ['#contact', t.nav.contact]].map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        {languages}
      </div>
    </>
  );
}
