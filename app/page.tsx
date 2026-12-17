import Link from 'next/link';
import { SportShowcase } from '@/components/PillarShowcase';
import { SplitSection } from '@/components/SplitSection';
import { SessionList } from '@/components/SessionList';
import { HomeInteractions } from '@/components/HomeInteractions';
import { TestimonialCards } from '@/components/TestimonialCards';
import { getUpcomingSessions } from '@/lib/data';
import { inline } from '@/lib/cms/rich';
import { getSections } from '@/lib/cms/store';
import {
  contactInfo,
  homeClub,
  homeCommunity,
  homeContactCards,
  homeEvents,
  homeHero,
  homeJoin,
  homeMission,
  homeMoveCards,
  homeQuote,
  homeShowcase,
  homeTestimonials,
  homeVideotar
} from '@/lib/cms/schema';

// A kártyák linkje és a képek kivágása rögzített; a szövegek és a képek az admin felületen szerkeszthetők.
const moveCardMeta = [
  { href: '/csoportos-edzesek', position: '74% center' },
  { href: '/online-tornak', position: 'center 40%' },
  { href: '/videotar', position: 'center center' },
  { href: '/csoportos-edzesek#rendezvenynaptar', position: 'center 72%' }
];
const eventPositions = [undefined, undefined, 'center top'];

const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;

const arrowLong = (
  <svg viewBox="0 0 36 16" fill="none" strokeWidth="1.2" aria-hidden="true">
    <line x1="0" y1="8" x2="34" y2="8" />
    <polyline points="27,2 34,8 27,14" />
  </svg>
);

// A csoportos órarend és a közelgő alkalmak egyelőre rejtve vannak; true értékkel újra látszanak.
const SHOW_SCHEDULE = false;

// A főoldal az eredeti FittForma kezdőlap dizájnját követi, az ügyfél új szerkezetével:
// hero → küldetés → idézet → csoportos és online tornák → közösség, videótár, rendezvények, vélemények.
export default async function HomePage() {
  const [sessions, c] = await Promise.all([
    SHOW_SCHEDULE ? getUpcomingSessions({ limit: 6, days: 14 }) : Promise.resolve([]),
    getSections({
      hero: homeHero,
      mission: homeMission,
      quote: homeQuote,
      showcase: homeShowcase,
      move: homeMoveCards,
      community: homeCommunity,
      videotar: homeVideotar,
      events: homeEvents,
      testimonials: homeTestimonials,
      join: homeJoin,
      cards: homeContactCards,
      club: homeClub,
      contact: contactInfo
    })
  ]);

  return (
    <>

        <section className="hero-section" id="on-demand" data-slide="0">
          <div className="hero-bg">
            <img
              src={c.hero.slide1}
              alt="FittForma by Gut Gabi Kezdőlap"
              className="hero-slide-img is-active"
              style={{ objectPosition: c.hero.slide1Focus }}
              data-slide-index="0"
            />
            <img
              src={c.hero.slide2}
              alt="FittForma by Gut Gabi Online és Csoportos Edzések"
              className="hero-slide-img"
              style={{ objectPosition: c.hero.slide2Focus }}
              data-slide-index="1"
            />
          </div>

          <div className="fe-grid hero-grid" id="heroGrid">
            <div className="hero-title-block">
              <h1 className="hero-title">{c.hero.title}</h1>
            </div>
            <div className="hero-cta-block" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
              <p className="home-hero-tagline">{inline(c.hero.tagline)}</p>
              <div className="ff-btn-Group home-hero-buttons">
                <Link href="/csoportos-edzesek" className="ff-btn ff-btn--lime">{c.hero.btn1}</Link>
                <Link href="/online-tornak" className="ff-btn ff-btn--sky">{c.hero.btn2}</Link>
              </div>
              <Link href="/videotar" className="cta-underline-link hero-cta">
                {c.hero.link1}
              </Link>
              <Link href="/online-tornak" style={{ fontFamily: 'var(--font-montserrat)', fontSize: '12px', fontWeight: '600', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(248, 243, 234, 0.9)', textDecoration: 'none', borderBottom: '1px solid rgba(198, 208, 122, 0.8)', paddingBottom: '3px' }}>
                {c.hero.link2}
              </Link>
            </div>
          </div>


          <div className="hero-dots" aria-label="Hero háttérkép váltó">
            <button className="hero-dot is-active" data-target-slide="0" aria-label="Háttér 1"></button>
            <button className="hero-dot" data-target-slide="1" aria-label="Háttér 2"></button>
          </div>
        </section>

        <SplitSection
          id="kuldetes"
          tone="cream"
          eyebrow={c.mission.eyebrow}
          title={c.mission.title}
          lead={c.mission.lead}
          paragraphs={c.mission.paragraphs}
          highlight={c.mission.highlight}
          image={c.mission.image}
          position="center 22%"
          cta={{ href: '/rolam', label: c.mission.cta }}
        />

        {/* Motivációs idézet teljes szélességű képként */}
        <section className="quote-image-band" id="motivacio" aria-label="Motivációs idézet">
          <img
            src={c.quote.image}
            alt={c.quote.alt}
            loading="lazy"
            decoding="async"
            width={1672}
            height={941}
          />
        </section>

        <SportShowcase c={c.showcase} />

        <section className="three-paths-section tone-white" id="mozgasi-lehetosegek">
          <div className="three-paths-inner">
            <div className="three-paths-header">
              <div className="three-paths-header-left">
                <span className="three-paths-pill">{c.move.pill}</span>
                <h2 className="three-paths-title">
                  {c.move.title}
                  <em>{c.move.titleEm}</em>
                </h2>
              </div>

              <div className="three-paths-header-right">
                <p className="three-paths-sub">{inline(c.move.sub)}</p>
                <Link href="/csoportos-edzesek" className="three-paths-all-link">
                  {c.move.allLink}
                </Link>
              </div>
            </div>
          </div>

          <div className="move-grid">
            {c.move.cards.map((m, i) => (
              <Link key={i} href={moveCardMeta[i]?.href || '/'} className={`move-card${m.image ? '' : ' move-card--plain'}`}>
                {m.image && (
                  <img loading="lazy" decoding="async" src={m.image} alt="" className="move-card-img" style={{ objectPosition: moveCardMeta[i]?.position }} />
                )}
                <span className="move-card-shade" aria-hidden="true" />
                <span className="move-card-body">
                  <span className="move-card-title">{m.title}</span>
                  <span className="move-card-text">{m.text}</span>
                  <span className="move-card-btn">
                    {m.cta}
                    <svg viewBox="0 0 16 12" fill="none" strokeWidth="1.5" aria-hidden="true">
                      <line x1="1" y1="6" x2="14" y2="6" />
                      <polyline points="9.5,1.5 14,6 9.5,10.5" />
                    </svg>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>


          {/* Közelgő alkalmak: az órarenddel együtt egyelőre rejtve */}
          {SHOW_SCHEDULE && (
          <section className="section tone-lime-soft">
            <div className="ff-container">
              <div className="section-head">
                <div>
                  <span className="ff-section-eyebrow eyebrow-sport">A következő két hét</span>
                  <h2 className="ff-section-title">Közelgő alkalmak</h2>
                </div>
                <Link href="/naptar" className="link-arrow">
                  Összes időpont &rarr;
                </Link>
              </div>
              <SessionList sessions={sessions} />
            </div>
          </section>
          )}



        <section className="community-arch-section tone-white" id="kozosseg">
          <div className="community-arch-inner">

            <div className="community-arch-media">
              <img loading="lazy" decoding="async"
                src={c.community.image}
                alt="A FittForma Közösség — közös torna a sportcsarnokban"
                className="community-arch-img"
                style={{ objectPosition: '50% 70%' }}
              />
            </div>


            <div className="community-arch-content">
              <h2 className="community-arch-title">{c.community.title}</h2>

              <div className="community-arch-text">
                {c.community.paragraphs.map((t, i) => (
                  <p key={i}>{inline(t)}</p>
                ))}
              </div>

              <Link href="/rolam#kozosseg" className="community-arch-cta">
                <span>{c.community.cta}</span>
                {arrowLong}
              </Link>
            </div>
          </div>
        </section>


        <section className="workouts-section" id="online-hed">
          <div className="fe-grid workouts-grid">
            <div className="workouts-eyebrow-block">
              <p className="workouts-eyebrow">{c.videotar.eyebrow}</p>
            </div>

            <div className="workouts-heading-block">
              <h2 className="workouts-heading">{c.videotar.heading}</h2>
            </div>

            <div className="workouts-image-block">
              <div className="oval-image-wrapper">
                <img loading="lazy" decoding="async"
                  src={c.videotar.image}
                  alt="FittForma edzésvideótár asztali gépen, tableten és mobilon"
                />
              </div>
            </div>

            <div className="workouts-list-block">
              <ul className="workouts-list">
                {c.videotar.list.map((t, i) => (
                  <li key={i}>{inline(t)}</li>
                ))}
              </ul>
            </div>

            <div className="workouts-cta-block">
              <Link href="/videotar" className="cta-underline-link workouts-cta">
                {c.videotar.cta}
              </Link>
            </div>
          </div>
        </section>


        {c.events.visible && (
          <section className="events-visual-section tone-cream" id="aktualis-programok">
            <div className="events-visual-inner">
              <div className="events-visual-header">
                <div className="events-visual-header-left">
                  <span className="three-paths-pill">{c.events.pill}</span>
                  <h2 className="three-paths-title">
                    {c.events.title}
                    <em>{c.events.titleEm}</em>
                  </h2>
                </div>

                <div className="events-visual-header-right">
                  <p className="three-paths-sub">{inline(c.events.sub)}</p>
                  <Link href="/csoportos-edzesek#rendezvenynaptar" className="three-paths-all-link">
                    {c.events.allLink}
                  </Link>
                </div>
              </div>

              <div className="events-visual-grid">
                {c.events.cards.map((e, i) => (
                  <article key={i} className="events-visual-card">
                    <Link href="/csoportos-edzesek#rendezvenynaptar" className="events-visual-media" aria-label={e.title}>
                      {e.image && (
                        <img
                          loading="lazy"
                          decoding="async"
                          src={e.image}
                          alt={e.title}
                          className="events-visual-img"
                          style={eventPositions[i] ? { objectPosition: eventPositions[i] } : undefined}
                        />
                      )}
                      {e.badge && <span className="events-visual-badge">{e.badge}</span>}
                    </Link>
                    <div className="events-visual-body">
                      <h3 className="events-visual-card-title">
                        <Link href="/csoportos-edzesek#rendezvenynaptar">{e.title}</Link>
                      </h3>
                      <p className="events-visual-card-desc">{inline(e.desc)}</p>
                      <Link href="/csoportos-edzesek#rendezvenynaptar" className="community-arch-cta events-visual-cta">
                        <span>{e.cta}</span>
                        {arrowLong}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}


        <section className="testimonials-cards-section tone-white" id="velemenyek" aria-label="Résztvevői vélemények">
          <div className="ff-container">
            <TestimonialCards eyebrow={c.testimonials.eyebrow} title={c.testimonials.title} items={c.testimonials.items} />
          </div>
        </section>


        <section className="join-photo-section" id="join-online" aria-label="Csatlakozz hozzánk">
          <img loading="lazy" decoding="async"
            src={c.join.image}
            alt={c.join.alt}
            className="join-photo-img"
            width={2400}
            height={1146}
          />
          <div className="join-photo-bar">
            <h2 className="join-photo-heading">{c.join.heading}</h2>
            <div className="join-photo-actions">
              <Link href="/videotar" className="ff-btn ff-btn--lime">{c.join.btn1}</Link>
              <Link href="/kapcsolat" className="ff-btn join-photo-btn-ghost">{c.join.btn2}</Link>
            </div>
          </div>
        </section>

        <section className="how-it-works-section" id="kapcsolat-elozetes">
          <div className="ff-container">
            <div className="contact-info-cards" style={{ marginBottom: '0' }}>
              <div className="contact-info-card">
                <span className="ff-section-eyebrow" style={{ color: 'var(--color-lime)' }}>{c.cards.c1Eyebrow}</span>
                <h3>{c.cards.c1Title}</h3>
                <p><a href={`mailto:${c.contact.email}`}>{c.contact.email}</a></p>
                <p style={{ marginTop: '8px', fontSize: '13px' }}>{inline(c.cards.c1Note)}</p>
              </div>

              <div className="contact-info-card">
                <span className="ff-section-eyebrow" style={{ color: 'var(--color-turquoise)' }}>{c.cards.c2Eyebrow}</span>
                <h3>{c.cards.c2Title}</h3>
                <p><a href={telHref(c.contact.phone)}>{c.contact.phone}</a></p>
                <p style={{ marginTop: '8px', fontSize: '13px' }}>{inline(c.cards.c2Note)}</p>
              </div>

              <div className="contact-info-card">
                <span className="ff-section-eyebrow" style={{ color: 'var(--color-lime)' }}>{c.cards.c3Eyebrow}</span>
                <h3>{c.cards.c3Title}</h3>
                <p>{c.cards.c3Line}</p>
                <p style={{ marginTop: '8px', fontSize: '13px' }}>{inline(c.cards.c3Note)}</p>
              </div>
            </div>
          </div>
        </section>


        <section className="club-band" id="sportegyesulet-sav">
          <div className="ff-container club-band-inner">
            <img
              src={c.club.logo}
              alt="Gut Gabi Sportegyesület logó"
              className="club-band-logo"
              loading="lazy"
              width={1000}
              height={382}
            />
            <div className="club-band-text">
              <span className="ff-section-eyebrow">{c.club.eyebrow}</span>
              <h2 className="club-band-title">{c.club.title}</h2>
              <p>{inline(c.club.text)}</p>
            </div>
            <Link href="/csoportos-edzesek#sportegyesulet" className="ff-btn ff-btn--sky">
              {c.club.btn}
            </Link>
          </div>
        </section>

      <HomeInteractions />
    </>
  );
}
