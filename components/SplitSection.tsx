import Link from 'next/link';
import { ReadMoreDialog } from '@/components/ReadMoreDialog';
import { inline } from '@/lib/cms/rich';

/** Szöveg + nagy kép kéthasábos szakasz (a Rólam oldal „olea” stílusa), minden aloldalon újrahasznosítva. */
export function SplitSection({
  id,
  eyebrow,
  title,
  lead,
  paragraphs = [],
  list,
  closing = [],
  highlight,
  image,
  position = 'center center',
  reverse = false,
  collapsed = false,
  tone = 'white',
  cta
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  paragraphs?: string[];
  list?: string[];
  closing?: string[];
  /** kiemelt (félkövér) zárómondat */
  highlight?: string;
  image: string;
  position?: string;
  reverse?: boolean;
  /** csak a bevezető látszik, a teljes szöveg a „Tovább olvasom” gombbal felugró ablakban */
  collapsed?: boolean;
  /** háttérszín */
  tone?: 'white' | 'cream' | 'sky-soft' | 'lime-soft';
  cta?: { href: string; label: string };
}) {
  return (
    <section id={id} className={`olea-split-section split-text-rich tone-${tone}${reverse ? ' olea-split-section--reverse' : ''}`}>
      <div className="olea-split-content">
        <span className="olea-split-rule" aria-hidden="true"></span>
        {eyebrow && <span className="ff-section-eyebrow">{eyebrow}</span>}
        <h2 className="olea-split-title">{title}</h2>
        {lead && <p className="olea-split-lead">{inline(lead)}</p>}
        {collapsed ? (
          <div className="olea-split-body">
            <ReadMoreDialog eyebrow={eyebrow} title={title}>
              {lead && <p className="readmore-lead">{inline(lead)}</p>}
              {paragraphs.map((t, i) => (
                <p key={i}>{inline(t)}</p>
              ))}
              {list && list.length > 0 && (
                <ul className="split-list">
                  {list.map((t, i) => (
                    <li key={i}>{inline(t)}</li>
                  ))}
                </ul>
              )}
              {closing.map((t, i) => (
                <p key={i}>{inline(t)}</p>
              ))}
              {highlight && (
                <p className="split-highlight">
                  <strong>{inline(highlight)}</strong>
                </p>
              )}
            </ReadMoreDialog>
          </div>
        ) : (
        <div className="olea-split-body">
          {paragraphs.map((t, i) => (
            <p key={i}>{inline(t)}</p>
          ))}
          {list && list.length > 0 && (
            <ul className="split-list">
              {list.map((t, i) => (
                <li key={i}>{inline(t)}</li>
              ))}
            </ul>
          )}
          {closing.map((t, i) => (
            <p key={i}>{inline(t)}</p>
          ))}
          {highlight && (
            <p className="split-highlight">
              <strong>{inline(highlight)}</strong>
            </p>
          )}
        </div>
        )}
        {cta && (
          <Link href={cta.href} className="olea-split-cta">
            <span className="olea-split-cta-arrow" aria-hidden="true">
              &rarr;
            </span>
            <span>{cta.label}</span>
          </Link>
        )}
      </div>
      <div className="olea-split-media">
        <img src={image} alt="" className="olea-split-img" loading="lazy" style={{ objectPosition: position }} />
      </div>
    </section>
  );
}
