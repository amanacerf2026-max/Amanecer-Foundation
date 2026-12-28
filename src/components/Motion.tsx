'use client';

import { ScrollTrigger, gsap, useGSAP } from '@/lib/gsap';
import { has } from '@/lib/preflight';

/** The small scroll movements of the page. Everything here is readable without them. */
export function Motion() {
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
