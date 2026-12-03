import type { Testimonial } from '@/lib/types';

export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section className="section section--white">
      <div className="ff-container">
        <div className="section-head">
          <div>
            <span className="ff-section-eyebrow">A közösség mondja</span>
            <h2 className="ff-section-title">Résztvevői vélemények</h2>
          </div>
        </div>
        <div className="card-grid">
          {items.slice(0, 6).map((t) => (
            <figure key={t.id} className="panel" style={{ margin: 0 }}>
              <blockquote style={{ fontSize: 16.5, lineHeight: 1.6, marginBottom: 14 }}>„{t.quote}”</blockquote>
              <figcaption>
                <strong>{t.author}</strong>
                {t.location && <span className="session-meta"> · {t.location}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
