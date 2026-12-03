/** Képes idézetsáv: a kép az egyik oldalon, mellette nagy betűs idézet sötét háttéren. */
export function QuoteBand({
  quote,
  note,
  image,
  position = 'center center',
  reverse = false,
  tone = 'white'
}: {
  quote: string;
  note?: string;
  image: string;
  position?: string;
  reverse?: boolean;
  /** háttérszín: fehér (alap), krém vagy kék */
  tone?: 'white' | 'cream' | 'sky' | 'sky-soft' | 'lime-soft';
}) {
  return (
    <section className={`quote-band quote-band--${tone} tone-${tone}${reverse ? ' quote-band--reverse' : ''}`}>
      <div className="quote-band-media">
        <img src={image} alt="" loading="lazy" decoding="async" style={{ objectPosition: position }} />
      </div>
      <figure className="quote-band-body">
        <span className="quote-band-mark" aria-hidden="true">„</span>
        <blockquote className="quote-band-text">{quote}</blockquote>
        {note && <figcaption className="quote-band-note">{note}</figcaption>}
      </figure>
    </section>
  );
}
