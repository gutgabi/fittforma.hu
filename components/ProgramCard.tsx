import Link from 'next/link';
import { formatHuf } from '@/lib/format';
import { programTypeLabels, type Program } from '@/lib/types';

export function priceLabel(p: Pick<Program, 'price_huf' | 'price_note'>): string {
  if (p.price_huf == null) return 'Ár hamarosan';
  return p.price_note ? `${formatHuf(p.price_huf)} · ${p.price_note}` : formatHuf(p.price_huf);
}

export function ProgramCard({ program }: { program: Program }) {
  return (
    <Link href={`/program/${program.slug}`} className={`program-card program-card--${program.pillar}`}>
      <div className="program-card-media">
        {program.image_url && <img src={program.image_url} alt="" loading="lazy" decoding="async" />}
      </div>
      <div className="program-card-body">
        <span className="program-card-type">{programTypeLabels[program.type]}</span>
        <h3 className="program-card-title">{program.title}</h3>
        {program.subtitle && <p className="program-card-sub">{program.subtitle}</p>}
        {program.location && <p className="program-card-sub">{program.location}</p>}
        <div className="program-card-foot">
          <span className="price-tag">{priceLabel(program)}</span>
          <span className="link-arrow">Részletek &rarr;</span>
        </div>
      </div>
    </Link>
  );
}
