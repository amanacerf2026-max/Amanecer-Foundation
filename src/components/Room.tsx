'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { Content } from '@/content/types';
import { ScrollTrigger, gsap, useGSAP } from '@/lib/gsap';
import { has } from '@/lib/preflight';
import type { Drive } from '@/scenes/View';

const RoomView = dynamic(() => import('@/scenes/RoomView'), { ssr: false });

export function Room({ t }: { t: Content['room'] }) {
  const track = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | undefined>(undefined);
  const drive = useRef<Drive>({ p: 0, wake: () => {} });
  const [live, setLive] = useState(false);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const count = t.steps.length;

  useGSAP(() => {
    if (!has('scene')) return;
    setLive(true);
    const tween = gsap.to(drive.current, {
      p: 1,
      ease: 'none',
      onUpdate: () => drive.current.wake(),
      scrollTrigger: {
        trigger: track.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onUpdate: (s) => setStep(Math.min(count - 1, Math.floor(s.progress * count))),
      },
    });
    trigger.current = tween.scrollTrigger;
  });

  // The 3D is fetched when the visitor is about one screen away from it.
  useEffect(() => {
    if (!live) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setLoad(true), io.disconnect()), { rootMargin: '100% 0px' });
    io.observe(track.current!);
    return () => io.disconnect();
  }, [live]);

  const goTo = (i: number) => {
    const s = trigger.current;
    if (s) window.scrollTo({ top: s.start + ((i + 0.72) / count) * (s.end - s.start), behavior: 'smooth' });
  };

  return (
    <section id="help" className="room">
      <div className="wrap pt-[clamp(80px,12vw,168px)] pb-10">
        <h2 className="t-head max-w-[16em]" data-rise>{t.title}</h2>
        <p className="t-lead mt-5 max-w-[42em] text-soft" data-rise>{t.lead}</p>
      </div>
      <div className="room-track" ref={track}>
        <div className="room-stage">
          <div className="wrap room-in">
            <div className={ready ? 'room-view live' : 'room-view'}>
             
              <img src="/images/room.webp" width={1200} height={1200} loading="lazy" alt={t.alt} />
              <div className={ready ? 'room-3d ready' : 'room-3d'} aria-hidden="true">
                {load && <RoomView drive={drive} onReady={() => setReady(true)} />}
              </div>
            </div>
            <div>
              <div className="room-count" aria-hidden="true">
                {t.steps.map((s, i) => <i key={s.title} className={i <= step ? 'on' : ''} />)}
              </div>
              <ol className="room-steps" aria-label={t.label}>
                {t.steps.map((s, i) => (
                  <li key={s.title} className={i === step ? 'on' : ''}>
                    <h3 className="t-sub">
                      {live ? <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => goTo(i)}>{s.title}</button> : s.title}
                    </h3>
                    <p><span>{s.text}</span></p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
