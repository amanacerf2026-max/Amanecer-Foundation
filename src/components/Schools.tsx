'use client';

import { useState } from 'react';
import { STATE_IDS, schoolsIn, type StateId } from '@/content/schools';
import type { Content, Lang } from '@/content/types';
import { ScrollTrigger } from '@/lib/gsap';

export function Schools({ t, lang }: { t: Content['schools']; lang: Lang }) {
  const [show, setShow] = useState<StateId | 'all'>('all');
  const pick = (id: StateId | 'all') => {
    setShow(id);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <>
      <div className="seg" role="group" aria-label={t.filter} data-rise>
        {(['all', ...STATE_IDS] as const).map((id) => (
          <button key={id} type="button" aria-pressed={show === id} onClick={() => pick(id)}>
            {id === 'all' ? t.all : t.states[id]}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{t.count[show]}</p>
      <div className="mt-8">
        {STATE_IDS.filter((id) => show === 'all' || show === id).map((id) => (
          <div className="state" key={id}>
            <div className="state-name">
              <h3 className="t-head text-green">{t.states[id]}</h3>
              <p className="mt-1 text-soft">{t.count[id]}</p>
            </div>
            <ul>
              {schoolsIn(id, lang).map((s) => (
                <li key={s.name}>
                  <span lang="en" className="font-semibold">{s.name}</span>
                  {s.place && <span className="block text-soft">{s.place}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
