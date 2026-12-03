import Link from 'next/link';
import { inline } from '@/lib/cms/rich';
import type { SectionValues } from '@/lib/cms/fields';
import type { homeShowcase } from '@/lib/cms/schema';

// A kártyák linkje és a képek kivágása rögzített, a szövegek és a képek az admin felületen szerkeszthetők.
const cardLinks = ['/csoportos-edzesek', '/online-tornak', '/videotar', '/csoportos-edzesek#rendezvenynaptar'];

/** A csoportos és online tornák képes bemutatója a főoldalon */
export function SportShowcase({ c }: { c: SectionValues<typeof homeShowcase> }) {
  return (
    <section className="showcase showcase--page tone-sky-soft" id="mozgasformak" aria-label="A FittForma szolgáltatásai">
      <div className="ff-container">
        <article className="showcase-pillar showcase-pillar--sport">
          <div className="showcase-media">
            <img src={c.imageMain} alt="" className="showcase-media-main" style={{ objectPosition: '62% 55%' }} loading="lazy" />
            <img src={c.imageSmall} alt="" className="showcase-media-small" style={{ objectPosition: '60% 40%' }} loading="lazy" />
            <span className="showcase-media-tag">{c.label}</span>
          </div>
          <div className="showcase-body">
            <span className="showcase-label">{c.label}</span>
            <h3 className="showcase-name">{c.name}</h3>
            <p className="showcase-intro">{inline(c.intro)}</p>
            <Link href="/csoportos-edzesek" className="ff-btn ff-btn--lime">
              {c.cta}
            </Link>
          </div>
        </article>
        {/* A mozgásformák kép nélküli szövegkártyákon */}
        <ol className="showcase-cards showcase-cards--sport">
          {c.cards.map((s, i) => (
            <li key={i}>
              <Link href={cardLinks[i] || '/'} className="showcase-card">
                <span className="showcase-card-top">
                  <span className="showcase-card-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="showcase-card-arrow" aria-hidden="true">&rarr;</span>
                </span>
                <span className="showcase-card-title">{s.title}</span>
                <span className="showcase-card-text">{s.text}</span>
                <span className="showcase-card-for">{s.forWhom}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
