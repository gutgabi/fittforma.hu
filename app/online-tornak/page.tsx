import type { Metadata } from 'next';
import Link from 'next/link';
import { FullHero } from '@/components/FullHero';
import { SplitSection } from '@/components/SplitSection';
import { getPlans } from '@/lib/data';
import { formatHuf } from '@/lib/format';
import { inline } from '@/lib/cms/rich';
import { getSections } from '@/lib/cms/store';
import { onlineClosing, onlineCommunity, onlineForWhom, onlineHero, onlineIntro, onlineJoin, onlineQuote } from '@/lib/cms/schema';

export const metadata: Metadata = {
  title: 'FittForma – Online és LIVE tornák',
  description: 'Mert bizony online is működik. Nem is akárhogy! Zárt online közösség, heti két élő LIVE edzéssel.'
};


export default async function OnlinePage() {
  const [plans, c] = await Promise.all([
    getPlans(),
    getSections({ hero: onlineHero, intro: onlineIntro, forWhom: onlineForWhom, quote: onlineQuote, community: onlineCommunity, join: onlineJoin, closing: onlineClosing })
  ]);
  const plan = plans[0];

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
          { href: '/tagsag', label: c.hero.btn1, primary: true },
          { href: '/videotar', label: c.hero.btn2, sky: true }
        ]}
      />

      <SplitSection
        id="bemutato"
        eyebrow={c.intro.eyebrow}
        title={c.intro.title}
        lead={c.intro.lead}
        paragraphs={c.intro.paragraphs}
        image={c.intro.image}
        cta={{ href: '/tagsag', label: c.intro.cta }}
      />

      <section className="section tone-sky-soft" id="neked-szol">
        <div className="ff-container">
          <span className="ff-section-eyebrow eyebrow-sport">{c.forWhom.eyebrow}</span>
          <h2 className="ff-section-title">{c.forWhom.title}</h2>
          <div className="forwhom-grid">
            {c.forWhom.list.map((t, i) => (
              <div key={i} className="forwhom-card">
                <span className="forwhom-num">{String(i + 1).padStart(2, '0')}</span>
                {inline(t)}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="quote-poster tone-white" id="idezet" aria-label="Idézet">
        <img
          src={c.quote.image}
          alt={c.quote.alt}
          className="quote-poster-img"
          width={1146}
          height={1150}
          loading="lazy"
          decoding="async"
        />
      </section>

      <SplitSection
        id="online-kozosseg"
        tone="cream"
        eyebrow={c.community.eyebrow}
        title={c.community.title}
        lead={c.community.lead}
        paragraphs={c.community.paragraphs}
        image={c.community.image}
        position="center 30%"
      />

      <section className="section tone-lime-soft" id="tagsag">
        <div className="ff-container detail-grid">
          <div>
            <span className="ff-section-eyebrow eyebrow-sport">{c.join.eyebrow}</span>
            <h2 className="ff-section-title">{c.join.title}</h2>
            <div className="prose">
              {c.join.paragraphs.map((t, i) => (
                <p key={i}>{inline(t)}</p>
              ))}
              {c.join.list.length > 0 && (
                <ul>
                  {c.join.list.map((t, i) => (
                    <li key={i}>{inline(t)}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <aside className="side-card">
            <h3>{plan?.name || 'Havi tagság'}</h3>
            <p className="stat-value" style={{ marginBottom: 6 }}>
              {plan ? formatHuf(plan.price_huf) : ''}
            </p>
            <p className="session-meta" style={{ marginBottom: 18 }}>
              {c.join.cardNote}
            </p>
            <Link href="/tagsag" className="ff-btn ff-btn--lime ff-btn--block">
              {c.join.btn}
            </Link>
            <p className="session-meta" style={{ marginTop: 12 }}>
              Már tag vagy? <Link href="/videotar/edzesek">Belépés a Videótárba</Link>
            </p>
          </aside>
        </div>
      </section>

      <section className="section closing-band tone-cream" id="zaras">
        <div className="ff-container">
          <p className="mission-quote">{inline(c.closing.quote)}</p>
          <p className="closing-band-sub">{c.closing.sub}</p>
          <Link href="/tagsag" className="ff-btn ff-btn--lime">
            {c.closing.btn}
          </Link>
        </div>
      </section>
    </>
  );
}
