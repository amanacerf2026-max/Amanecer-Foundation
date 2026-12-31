
import { ArrowUpRight, Plus } from 'lucide-react';
import { ADDRESS, DETAILS as d, DIRECTORS } from '@/content/details';
import { PHOTOS } from '@/content/gallery';
import type { Content, Lang } from '@/content/types';
import { Dawn } from './Dawn';
import { Facts } from './Facts';
import { Header } from './Header';
import { Motion } from './Motion';
import { Room } from './Room';
import { Schools } from './Schools';

const PORTAL = 'https://vidyanjali.education.gov.in/';
const digits = (s: string) => s.replace(/\D/g, '');

type Row = { label: string; value: string; href?: string; code?: boolean };

function Rows({ rows }: { rows: Row[] }) {
  const shown = rows.filter((r) => r.value);
  if (!shown.length) return null;
  return (
    <dl className="grid gap-5">
      {shown.map((r) => (
        <div key={r.label}>
          <dt className="font-semibold">{r.label}</dt>
          <dd className={r.code ? 'code' : 'max-w-[26em]'} lang={r.href || r.code ? undefined : 'en'}>
            {r.href ? <a className="link" href={r.href}>{r.value}</a> : r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Site({ t, lang }: { t: Content; lang: Lang }) {
  const r = t.about.registration;
  const l = t.contact.labels;
  const registration: Row[] = [
    { label: r.cin, value: d.cin, code: true },
    { label: r.darpan, value: d.darpan, code: true },
    { label: r.a12, value: d.registration12A, code: true },
    { label: r.g80, value: d.registration80G, code: true },
  ];
  const contact: Row[] = [
    { label: l.phone, value: d.phone, href: `tel:+${digits(d.phone)}` },
    { label: l.whatsapp, value: d.whatsapp, href: `https://wa.me/${digits(d.whatsapp)}` },
    { label: l.email, value: d.email, href: `mailto:${d.email}` },
    { label: l.address, value: ADDRESS },
    ...(['facebook', 'instagram', 'linkedin', 'youtube'] as const).map((k) => ({
      label: { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube' }[k],
      value: /^https?:\/\//.test(d[k]) ? 'Amanecer Foundation' : '',
      href: d[k],
    })),
  ];

  return (
    <>
      <Facts t={t} lang={lang} />
      <a className="btn skip" href="#main">{t.skip}</a>
      <Header t={{ home: t.home, language: t.language, menu: t.menu, nav: t.nav }} lang={lang} />
      <div id="page">
        <main id="main" tabIndex={-1} className="outline-none">
          <Dawn t={t.dawn} />

          <section id="about" className="band">
            <div className="wrap">
              <h2 className="t-head" data-rise>{t.about.title}</h2>
              <p className="t-sub mt-6 max-w-[26em] font-medium text-soft" data-rise>{t.about.lead}</p>
              <div className="mt-[clamp(48px,7vw,96px)] grid gap-12 md:grid-cols-2 md:gap-[clamp(40px,7vw,100px)]">
                <div data-rise>
                  <h3 className="t-sub">{t.about.story.title}</h3>
                  <p className="mt-3">{t.about.story.text}</p>
                  <p className="mt-4">{t.about.story.more}</p>
                </div>
                <div data-rise>
                  <h3 className="t-sub">{t.about.section8.title}</h3>
                  <p className="mt-3">{t.about.section8.text}</p>
                  <div className="mt-6 empty:hidden"><Rows rows={registration} /></div>
                </div>
              </div>
            </div>
          </section>

          <Room t={t.room} />

          <section className="band">
            <div className="wrap">
              <h2 className="t-sub text-green" data-rise>{t.skills.title}</h2>
              <p className="mt-2 mb-9 text-soft" data-rise>{t.skills.lead}</p>
              <ul className="skills">{t.skills.list.flatMap((s) => [<li key={s}>{s}</li>, ' '])}</ul>
            </div>
          </section>

          <section id="how" className="mx-auto max-w-[1440px] px-2 md:px-4">
            <div className="how band">
              <div className="wrap">
                <h2 className="t-head max-w-[14em]" data-rise>{t.how.title}</h2>
                <ol className="how-steps mt-[clamp(40px,6vw,72px)]">
                  <li className="path" role="presentation" aria-hidden="true">
                    <svg viewBox="0 0 1000 220" preserveAspectRatio="none" fill="none" strokeWidth="4" strokeLinecap="round">
                      <path d="M0 211Q500 22 1000 22" stroke="#0b3a20" strokeOpacity=".18" vectorEffect="non-scaling-stroke" />
                      <path className="walked" d="M0 211Q500 22 1000 22" stroke="#f5822a" vectorEffect="non-scaling-stroke" />
                    </svg>
                    <b />
                  </li>
                  {t.how.steps.map((s) => (
                    <li key={s.title}>
                      <h3 className="t-sub">{s.title}</h3>
                      <p className="mt-2 max-w-[24em]">{s.text}</p>
                    </li>
                  ))}
                </ol>
                <div className="mt-[clamp(56px,8vw,104px)] grid gap-4 border-t border-deep/20 pt-8 md:grid-cols-2 md:gap-10" data-rise>
                  <h3 className="t-sub">{t.how.money.title}</h3>
                  <p className="max-w-[34em]">{t.how.money.text}</p>
                </div>
              </div>
            </div>
          </section>

          <section id="schools" className="band">
            <div className="wrap">
              <h2 className="t-head max-w-[14em]" data-rise>{t.schools.title}</h2>
              <p className="t-lead mt-4 mb-9 text-soft" data-rise>{t.schools.lead}</p>
              <Schools t={t.schools} lang={lang} />
            </div>
          </section>

          <section id="directors" className="band bg-mist">
            <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
              <h2 className="t-head" data-rise>{t.directors.title}</h2>
              <div className="faces">
                {DIRECTORS.map((p) => (
                  <figure key={p.name} data-rise>
                    <div><img src={p.photo} width={640} height={800} loading="lazy" alt={`${t.directors.portrait} ${p.name}`} /></div>
                    <figcaption className="mt-4">
                      <span lang="en" className="t-sub block leading-tight font-[650]">{p.name}</span>
                      <span className="mt-1 block text-soft">{t.directors.role}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          <section id="gallery" className="band">
            <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
              <h2 className="t-head" data-rise>{t.gallery.title}</h2>
              <div className="photos">
                {PHOTOS.map((p) => (
                  <figure key={p.src} data-rise>
                    <img src={p.src} width={p.width} height={p.height} loading="lazy" alt={p.alt[lang]} />
                    <figcaption className="mt-4">
                      <span className="t-sub block leading-tight font-[650]">{p.title[lang]}</span>
                      <span className="mt-1 block text-soft">{p.text[lang]}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          <section id="questions" className="band bg-mist">
            <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
              <h2 className="t-head" data-rise>{t.questions.title}</h2>
              <div className="asks">
                {t.questions.list.map((q) => (
                  <details key={q.title}>
                    <summary><h3>{q.title}</h3><Plus size={22} aria-hidden /></summary>
                    <p>{q.text}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>

          <section id="contact" className="band bg-amber text-deep">
            <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-24">
              <div>
                <h2 className="t-head mb-8" data-rise>{t.contact.title}</h2>
                <Rows rows={contact} />
                {!d.phone && !d.email && !d.whatsapp && <p className="mt-5 font-semibold">{t.contact.pending}</p>}
                <a className="btn mt-8" href={PORTAL} target="_blank" rel="noopener">
                  {t.contact.portal} <ArrowUpRight size={20} aria-hidden /><span className="sr-only">({t.contact.newTab})</span>
                </a>
              </div>
              <dl className="grid content-start gap-8">
                {t.contact.who.map((w) => (
                  <div key={w.title} data-rise>
                    <dt className="t-sub font-[650]">{w.title}</dt>
                    <dd className="mt-1 max-w-[34em]">{w.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </main>

        <footer className="wrap grid gap-10 py-16 md:grid-cols-[auto_1fr] md:items-center md:gap-20">
          <img src="/images/logo.webp" width={720} height={504} loading="lazy" alt="Amanecer Foundation" className="h-auto w-52" />
          <div className="grid gap-3 text-[1rem] text-soft">
            <p className="max-w-[46em]">{t.footer.note}</p>
            <p>{t.footer.source}</p>
            <p>© 2026 <span lang="en">Amanecer Foundation</span></p>
          </div>
        </footer>
      </div>
      <Motion />
    </>
  );
}
