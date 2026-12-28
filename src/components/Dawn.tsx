'use client';

import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import type { Content } from '@/content/types';
import { gsap, useGSAP } from '@/lib/gsap';
import { has } from '@/lib/preflight';
import type { Drive } from '@/scenes/View';

const DawnView = dynamic(() => import('@/scenes/DawnView'), { ssr: false });

export function Dawn({ t }: { t: Content['dawn'] }) {
  const root = useRef<HTMLElement>(null);
  const drive = useRef<Drive>({ p: 0, wake: () => {} });
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);

  useGSAP(
    () => {
      if (!has('scene')) return;
      const [first, name, schools] = gsap.utils.toArray<HTMLElement>('[data-words]');
      gsap
        .timeline({
          defaults: { ease: 'none', duration: 0.08 },
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
        })
        .to(drive.current, { p: 1, duration: 1, onUpdate: () => drive.current.wake() }, 0)
        .to(first, { autoAlpha: 0, y: -40 }, 0.1)
        .fromTo(name, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0 }, 0.24)
        .to(name, { autoAlpha: 0, y: -40 }, 0.5)
        .fromTo(schools, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0 }, 0.74);

      // The words and the still picture come first; the 3D waits until the browser is free.
      const go = () => ('requestIdleCallback' in window ? requestIdleCallback(() => setLoad(true), { timeout: 1500 }) : setTimeout(() => setLoad(true), 300));
      if (document.readyState === 'complete') go();
      else window.addEventListener('load', go, { once: true });
      return () => window.removeEventListener('load', go);
    },
    { scope: root },
  );

  return (
    <section id="top" className="dawn" ref={root}>
      <div className="dawn-pin">
        <div className="dawn-view">
        <picture className="dawn-still">
          <source media="(max-aspect-ratio: 1/1)" srcSet="/images/dawn-tall.webp" />
         
          <img src="/images/dawn-wide.webp" width={1920} height={1080} alt={t.alt} fetchPriority="high" />
        </picture>
        <div className={ready ? 'dawn-3d ready' : 'dawn-3d'} aria-hidden="true">
          {load && <DawnView drive={drive} onReady={() => setReady(true)} />}
        </div>
        <div className="dawn-words wrap" data-words>
          <h1 className="t-hero">{t.title}</h1>
          <p className="t-lead">{t.lead}</p>
          <div className="dawn-actions">
            <a className="btn" href="#help">{t.primary} <ArrowDown size={20} aria-hidden /></a>
            <a className="link" href="#schools">{t.secondary}</a>
          </div>
        </div>
        </div>
        <div className="dawn-later">
          {[t.name, t.schools].map((w) => (
            <div className="wrap" data-words key={w.title}>
              <h2 className="t-head">{w.title}</h2>
              <p className="t-lead">{w.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
