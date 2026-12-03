import Link from 'next/link';
import { inline } from '@/lib/cms/rich';

/** Teljes képernyős hero minden aloldalon, a főoldallal azonos méretben: a kép kitölti a képernyőt. */
export function FullHero({
  id,
  eyebrow,
  title,
  lead,
  image,
  position = 'center center',
  variant = 'neutral',
  align = 'left',
  strongShade = false,
  buttons = []
}: {
  id?: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  image: string;
  position?: string;
  variant?: 'sport' | 'coaching' | 'neutral';
  /** a szöveg oldala: arra tesszük, ahol a fotón üres a háttér */
  align?: 'left' | 'right';
  /** mozgalmas fotónál erősebb sötétítés a szöveg mögött */
  strongShade?: boolean;
  buttons?: { href: string; label: string; primary?: boolean; sky?: boolean }[];
}) {
  const primaryClass = variant === 'coaching' ? 'ff-btn--turquoise' : 'ff-btn--lime';
  return (
    <>
      <section id={id} className={`full-hero full-hero--${variant} full-hero--${align}${strongShade ? ' full-hero--strong' : ''}`}>
        <img src={image} alt="" className="full-hero-img" style={{ objectPosition: position }} />
        <div className="full-hero-shade" aria-hidden="true" />
        <div className="ff-container full-hero-inner">
          <div className="full-hero-text">
            {eyebrow && <span className="full-hero-eyebrow">{eyebrow}</span>}
            <h1 className="full-hero-title">{title}</h1>
            {lead && <p className="full-hero-lead">{inline(lead)}</p>}
            {buttons.length > 0 && (
              <div className="ff-btn-Group">
                {buttons.map((b) => (
                  <Link key={b.href + b.label} href={b.href} className={b.primary ? `ff-btn ${primaryClass}` : b.sky ? 'ff-btn ff-btn--sky' : 'ff-btn full-hero-ghost'}>
                    {b.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
        <a href="#hero-utan" className="full-hero-scroll" aria-label="Görgetés a tartalomhoz">
          <span />
        </a>
      </section>
      <div id="hero-utan" />
    </>
  );
}
