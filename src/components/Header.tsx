'use client';

import { useEffect, useRef, useState } from 'react';
import { LANGS, type Content, type Lang } from '@/content/types';

const SECTIONS = ['about', 'help', 'how', 'schools', 'directors', 'gallery', 'contact'] as const;

/** The section in the middle of the screen, or '' in the opening scene. */
function useHere() {
  const [here, setHere] = useState('');
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) seen.add(e.target.id);
          else seen.delete(e.target.id);
        }
        const now = SECTIONS.find((id) => seen.has(id));
        // Between two sections the last one stays marked.
        if (now) setHere(now);
        else if (seen.has('top')) setHere('');
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    for (const id of ['top', ...SECTIONS]) io.observe(document.getElementById(id)!);
    return () => io.disconnect();
  }, []);
  return here;
}

export function Header({ t, lang }: { t: Pick<Content, 'home' | 'language' | 'menu' | 'nav'>; lang: Lang }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const here = useHere();

  useEffect(() => {
    if (!open) return;
    const page = document.getElementById('page')!;
    const wide = matchMedia('(min-width: 75em)');
    const from = scrollY;
    const close = () => setOpen(false);
    const moved = () => Math.abs(scrollY - from) > 40 && close();
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      button.current?.focus();
    };
    page.inert = true; // the keyboard stays in the menu while it is open
    document.addEventListener('keydown', key);
    window.addEventListener('scroll', moved, { passive: true });
    wide.addEventListener('change', close);
    return () => {
      page.inert = false;
      document.removeEventListener('keydown', key);
      window.removeEventListener('scroll', moved);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  const links = SECTIONS.map((id) => (
    <a
      key={id}
      href={`#${id}`}
      className={id === 'contact' ? 'btn' : undefined}
      aria-current={id === here ? 'location' : undefined}
      onClick={() => setOpen(false)}
    >
      {t.nav[id]}
    </a>
  ));

  const languages = (
    <div className="langs" role="group" aria-label={t.language}>
      {LANGS.map((l) => (
        // Changing the language keeps the visitor in the same section.
        <a key={l.id} href={here ? `${l.href}#${here}` : l.href} lang={l.id} hrefLang={l.id} aria-current={l.id === lang ? 'true' : undefined}>
          {l.label}
        </a>
      ))}
    </div>
  );

  return (
    <>
      <div className={open ? 'shade open' : 'shade'} onClick={() => setOpen(false)} />
      <header className="bar">
        <div className="wrap bar-in">
          <a className="brand" href="#top" aria-label={t.home} onClick={() => setOpen(false)}>
            <img src="/images/mark.webp" width={176} height={176} alt="" />
            <span lang="en">Amanecer<br />Foundation</span>
          </a>
          <nav className="bar-links" aria-label={t.menu.label}>
            {links}
            {languages}
          </nav>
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
          <nav id="menu" className={open ? 'panel open' : 'panel'} aria-label={t.menu.label}>
            {links}
            {languages}
          </nav>
        </div>
      </header>
    </>
  );
}
