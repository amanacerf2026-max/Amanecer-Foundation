'use client';

import { useEffect } from 'react';
import { ScrollTrigger, gsap, useGSAP } from '@/lib/gsap';
import { has } from '@/lib/preflight';

/**
 * Links inside the page. A near section is scrolled to. A far one would race through both 3D scenes,
 * so the page fades out and comes back at the right place.
 */
function useJumps() {
  useEffect(() => {
    const page = document.getElementById('page')!;
    let timer = 0;
    const press = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !has('motion')) return;
      const to = document.getElementById(a.hash.slice(1));
      if (!to || Math.abs(to.getBoundingClientRect().top) < innerHeight * 1.5) return;
      e.preventDefault();
      page.classList.add('away');
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (location.hash !== a.hash) history.pushState(history.state, '', a.hash);
        to.scrollIntoView({ behavior: 'instant', block: 'start' });
        ScrollTrigger.update();
        // The keyboard goes on from the new place.
        if (!to.hasAttribute('tabindex')) to.tabIndex = -1;
        to.style.outline = 'none';
        to.focus({ preventScroll: true });
        page.classList.remove('away');
      }, 170);
    };
    document.addEventListener('click', press);

    // Opened at a section, for example after changing the language: go there at once, without the long scroll.
    const settle = () => {
      const first = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (first && performance.getEntriesByType('navigation').every((n) => (n as PerformanceNavigationTiming).type === 'navigate')) {
        first.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
      requestAnimationFrame(() => document.documentElement.classList.add('settled'));
    };
    if (document.readyState === 'complete') settle();
    else window.addEventListener('load', settle, { once: true });
    return () => {
      window.removeEventListener('load', settle);
      document.removeEventListener('click', press);
      clearTimeout(timer);
    };
  }, []);
}

/** The small scroll movements of the page. Everything here is readable without them. */
export function Motion() {
  useJumps();
  useGSAP(() => {
    if (!has('motion')) return;

    // Text and blocks rise into place once.
    gsap.set('[data-rise]', { autoAlpha: 0, y: 32 });
    ScrollTrigger.batch('[data-rise]', {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, clearProps: 'transform' }),
    });

    // Each skill darkens as it is read.
    gsap.fromTo(
      '.skills li',
      { color: '#63766a' },
      { color: '#10281a', duration: 0.4, stagger: 0.25, ease: 'none', scrollTrigger: { trigger: '.skills', start: 'top 80%', end: 'bottom 55%', scrub: 0.4 } },
    );

    // The sun climbs along the path of the four steps.
    const path = document.querySelector<HTMLElement>('.path');
    if (path) {
      const place = (p: number) => {
        path.style.setProperty('--p', String(p));
        path.style.setProperty('--x', `${p * 100}%`);
        path.style.setProperty('--y', `${(1 - p) ** 2 * 96 + 2 * (1 - p) * p * 10 + p * p * 10}%`);
      };
      const at = { p: 0 };
      place(0);
      gsap.to(at, { p: 0.9, ease: 'none', onUpdate: () => place(at.p), scrollTrigger: { trigger: '.how-steps', start: 'top 75%', end: 'bottom 60%', scrub: 0.5 } });
    }

    // Portraits settle as they come into view.
    gsap.utils.toArray<HTMLElement>('.faces img').forEach((img) =>
      gsap.fromTo(img, { scale: 1.1 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'center 55%', scrub: 0.4 } }),
    );

    // Heights change when the fonts arrive.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  });
  return null;
}
