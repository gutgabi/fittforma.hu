import type { Metadata } from 'next';
import Link from 'next/link';
import { FullHero } from '@/components/FullHero';
import { SplitSection } from '@/components/SplitSection';
import { priceLabel } from '@/components/ProgramCard';
import { SessionPicker } from '@/components/SessionPicker';
import { toPickerItems } from '@/lib/picker';
import { getPrograms, getUpcomingSessions } from '@/lib/data';
import { inline } from '@/lib/cms/rich';
import { getSections } from '@/lib/cms/store';
import { groupClub, groupEvents, groupHero, groupIntro, groupJoin, groupQuote } from '@/lib/cms/schema';

export const metadata: Metadata = {
  title: 'FittForma – Csoportos edzések',
  description:
    'Csoportos alakformáló edzések, a FittForma rendezvénynaptár és a Gut Gabi Sportegyesület – egy helyen.'
};


// Az „Órarend és díjak” szakasz egyelőre rejtve van; true értékkel újra megjelenik.
const SHOW_SCHEDULE = false;

export default async function GroupTrainingPage() {
  const [programs, sessions, clubPrograms, c] = await Promise.all([
    getPrograms({ pillar: 'sport', types: ['csoportos_torna'] }),
    getUpcomingSessions({ pillar: 'sport', types: ['csoportos_torna'], days: 28 }),
    getPrograms({ pillar: 'sport', types: ['sportegyesulet'] }),
    getSections({ hero: groupHero, intro: groupIntro, quote: groupQuote, events: groupEvents, club: groupClub, join: groupJoin })
  ]);
  const club = clubPrograms[0];

  return (
    <>
      <FullHero
        id="nyito"
        variant="sport"
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        lead={c.hero.lead}
        image={c.hero.image}
        position={c.hero.focus}
        strongShade
        buttons={[
          { href: '#rendezvenynaptar', label: c.hero.btn1, primary: true },
          { href: '#sportegyesulet', label: c.hero.btn2 }
        ]}
      />

      <SplitSection
        id="bemutato"
        eyebrow={c.intro.eyebrow}
        title={c.intro.title}
        lead={c.intro.lead}
        paragraphs={c.intro.paragraphs}
        image={c.intro.image}
        position="40% center"
        cta={{ href: '/kapcsolat', label: c.intro.cta }}
      />


      <section className="quote-poster tone-white" id="idezet" aria-label="Idézet">
        <img
          src={c.quote.image}
          alt={c.quote.alt}
          className="quote-poster-img"
          width={1254}
          height={1254}
          loading="lazy"
          decoding="async"
        />
      </section>

      {/* Órarend és díjak: egyelőre rejtve (SHOW_SCHEDULE = true esetén újra látszik) */}
      {SHOW_SCHEDULE && (
      <section className="section tone-white" id="idopontok">
        <div className="ff-container">
          <div className="section-head">
            <div>
              <span className="ff-section-eyebrow eyebrow-sport">Online jelentkezés</span>
              <h2 className="ff-section-title">Órarend és díjak</h2>
            </div>
          </div>
          <div className="table-scroll panel">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Óra</th>
                  <th>Mikor</th>
                  <th>Helyszín</th>
                  <th>Díj</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {programs.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.title}</strong>
                    </td>
                    <td>{p.subtitle}</td>
                    <td>{p.location}</td>
                    <td>{priceLabel(p)}</td>
                    <td>
                      <Link href={`/program/${p.slug}`} className="link-arrow">
                        Időpontok &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="ff-section-title" style={{ fontSize: 'clamp(26px,2.6vw,36px)', marginTop: 34 }}>
            Jelentkezés a következő 4 hét alkalmaira
          </h3>
          <p className="ff-section-lead" style={{ marginBottom: 18 }}>
            Jelöld be, melyik napokon jössz; több alkalomra is egyszerre jelentkezhetsz.
          </p>
          <SessionPicker items={toPickerItems(sessions)} showPillarFilter={false} />
        </div>
      </section>
      )}

      {/* A korábbi Rendezvények oldalból: rendezvénynaptár */}
      <section className="section tone-lime-soft" id="rendezvenynaptar">
        <div className="ff-container">
          <span className="ff-section-eyebrow eyebrow-sport">{c.events.eyebrow}</span>
          <h2 className="ff-section-title">{c.events.title}</h2>
          <p className="ff-section-lead" style={{ maxWidth: 760 }}>
            {inline(c.events.lead)}
          </p>
          <h3 className="ff-section-title" style={{ fontSize: 'clamp(24px,2.4vw,32px)', marginTop: 30 }}>
            {c.events.subtitle}
          </h3>
          {c.events.events.length > 0 ? (
            <ul className="event-list" style={{ marginTop: 18 }}>
              {c.events.events.map((e, i) => (
                <li key={i} className="event-list-item">
                  <span className="event-list-date">{e.date}</span>
                  <span className="event-list-main">
                    <strong>{e.title}</strong>
                    {e.place && <span className="event-list-place">{e.place}</span>}
                    {e.text && <span className="event-list-text">{inline(e.text)}</span>}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="coming-soon" style={{ marginTop: 18 }}>
              <strong>{c.events.soonTitle}</strong>
              {c.events.soonText}
            </div>
          )}
        </div>
      </section>

      {/* A korábbi Sportegyesület oldalból: az oldal utolsó harmada */}
      <SplitSection
        id="sportegyesulet"
        tone="sky-soft"
        eyebrow={c.club.eyebrow}
        title={c.club.title}
        lead={c.club.lead}
        paragraphs={c.club.paragraphs}
        list={c.club.list}
        image={c.club.image}
        position="center top"
      />

      <section className="section tone-cream" id="csatlakozas">
        <div className="ff-container detail-grid">
          <div>
            <span className="ff-section-eyebrow eyebrow-sport">{c.join.eyebrow}</span>
            <h2 className="ff-section-title">{c.join.title}</h2>
            <div className="prose">
              {c.join.paragraphs.map((t, i) => (
                <p key={i}>{inline(t)}</p>
              ))}
            </div>
          </div>
          <aside className="side-card">
            <h3>{c.join.cardTitle}</h3>
            <p className="stat-value" style={{ marginBottom: 4 }}>{c.join.price}</p>
            <p className="session-meta" style={{ marginBottom: 14 }}>{c.join.priceNote}</p>
            <p className="session-meta" style={{ marginBottom: 16 }}>
              {inline(c.join.cardText)}
            </p>
            {club ? (
              <Link href={`/jelentkezes/${club.slug}`} className="ff-btn ff-btn--lime ff-btn--block">
                {c.join.btn}
              </Link>
            ) : (
              <Link href="/kapcsolat" className="ff-btn ff-btn--lime ff-btn--block">
                {c.join.btn}
              </Link>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
