'use client';

import { useEffect, useState } from 'react';

export interface TestimonialItem {
  name: string;
  meta: string;
  quote: string;
}

/** Ügyfélvélemények kártyákon: gépen 3 kártya látszik, a nyilakkal jön a következő 3 (mobilon egyesével). */
export function TestimonialCards({
  eyebrow,
  title,
  items: testimonials
}: {
  eyebrow: string;
  title: string;
  items: TestimonialItem[];
}) {
  const [perPage, setPerPage] = useState(3);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const mqSmall = window.matchMedia('(max-width: 700px)');
    const mqMid = window.matchMedia('(max-width: 1024px)');
    const update = () => setPerPage(mqSmall.matches ? 1 : mqMid.matches ? 2 : 3);
    update();
    mqSmall.addEventListener('change', update);
    mqMid.addEventListener('change', update);
    return () => {
      mqSmall.removeEventListener('change', update);
      mqMid.removeEventListener('change', update);
    };
  }, []);

  const pages = Math.max(1, Math.ceil(testimonials.length / perPage));
  const current = Math.min(page, pages - 1);
  const visible = testimonials.slice(current * perPage, current * perPage + perPage);
  const go = (d: number) => setPage((p) => (Math.min(p, pages - 1) + d + pages) % pages);

  return (
    <div className="tcards">
      <div className="tcards-head">
        <span className="ff-section-eyebrow">{eyebrow}</span>
        <h2 className="tcards-title">{title}</h2>
      </div>
      <div className="tcards-grid" style={{ gridTemplateColumns: `repeat(${perPage}, minmax(0, 1fr))` }} key={`${current}-${perPage}`}>
        {visible.map((t, i) => (
          <figure key={`${t.name}-${i}`} className="tcard">
            <span className="tcard-mark" aria-hidden="true">„</span>
            <blockquote className="tcard-quote">{t.quote}</blockquote>
            <figcaption className="tcard-author">
              <strong>{t.name}</strong>
              <span>{t.meta}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {pages > 1 && (
        <div className="tcards-controls">
          <button type="button" className="tcards-arrow" onClick={() => go(-1)} aria-label="Előző vélemények">
            <svg viewBox="0 0 24 14" fill="none" strokeWidth="1.5" aria-hidden="true">
              <line x1="23" y1="7" x2="2" y2="7" />
              <polyline points="7,2 2,7 7,12" />
            </svg>
          </button>
          <div className="tcards-dots">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                className={`tcards-dot${i === current ? ' is-active' : ''}`}
                onClick={() => setPage(i)}
                aria-label={`${i + 1}. oldal`}
              />
            ))}
          </div>
          <button type="button" className="tcards-arrow" onClick={() => go(1)} aria-label="Következő vélemények">
            <svg viewBox="0 0 24 14" fill="none" strokeWidth="1.5" aria-hidden="true">
              <line x1="1" y1="7" x2="22" y2="7" />
              <polyline points="17,2 22,7 17,12" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
