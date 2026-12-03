/** Idézet színes „pacákban” (a korábbi FittForma oldal stílusában), kép nélkül. */
export function QuoteBlob({ quote, note, tone = 'cream' }: { quote: string; note?: string; tone?: 'white' | 'cream' }) {
  return (
    <section className={`quote-blob tone-${tone}`}>
      <div className="quote-blob-stage">
        <svg className="quote-blob-shape quote-blob-shape--lime" viewBox="0 0 600 600" aria-hidden="true">
          <path d="M421 77c67 41 118 117 121 196 3 80-42 162-108 218-66 55-153 84-235 63S48 466 30 385 34 207 92 142C150 78 243 32 315 33c40 1 72 19 106 44Z" />
        </svg>
        <svg className="quote-blob-shape quote-blob-shape--sky" viewBox="0 0 600 600" aria-hidden="true">
          <path d="M455 118c55 56 92 140 72 214-21 74-99 138-183 168-84 31-174 28-232-17C54 438 28 352 40 271c13-81 64-157 133-196 70-40 158-43 222-17 23 10 43 34 60 60Z" />
        </svg>
        <svg className="quote-blob-shape quote-blob-shape--dot" viewBox="0 0 600 600" aria-hidden="true">
          <path d="M300 60c110 0 230 70 240 190 10 120-100 250-240 270S60 430 60 300 190 60 300 60Z" />
        </svg>
        <figure className="quote-blob-body">
          <span className="quote-blob-mark" aria-hidden="true">„</span>
          <blockquote className="quote-blob-text">{quote}</blockquote>
          {note && <figcaption className="quote-blob-note">{note}</figcaption>}
        </figure>
      </div>
    </section>
  );
}
