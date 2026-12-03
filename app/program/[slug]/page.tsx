import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTheme } from '@/components/PageTheme';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/PageHero';
import { priceLabel } from '@/components/ProgramCard';
import { SessionPicker } from '@/components/SessionPicker';
import { toPickerItems } from '@/lib/picker';
import { getProgramBySlug, getUpcomingSessions } from '@/lib/data';
import { pillars } from '@/lib/config';
import { programTypeLabels } from '@/lib/types';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProgramBySlug(slug);
  if (!p) return {};
  return { title: p.title, description: p.description || p.subtitle || undefined, openGraph: { images: p.image_url ? [p.image_url] : undefined } };
}

export default async function ProgramPage({ params }: Props) {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program || !program.is_published) notFound();
  const sessions = await getUpcomingSessions({ programId: program.id, days: 60 });
  const pillar = pillars[program.pillar];
  // A kártyákhoz készült plakátképek szöveget tartalmaznak; a teljes képernyős herónál fotót használunk.
  const posterFallback: Record<string, string> = {
    csoportos_torna: '/assets/images/ff-rolam-kep1.jpg',
    online_torna: '/assets/images/ff-online-3.jpg'
  };
  const heroImage =
    program.image_url && !program.image_url.includes('-card')
      ? program.image_url
      : posterFallback[program.type] || '/assets/images/hero-gabi-main.jpg';
  const isOnlineMembership = program.type === 'online_torna';
  const btnClass = program.pillar === 'coaching' ? 'ff-btn ff-btn--turquoise ff-btn--block' : 'ff-btn ff-btn--lime ff-btn--block';

  return (
    <>
      {program.pillar === 'coaching' && <PageTheme theme="coaching" />}
      <PageHero
        eyebrow={`${pillar.short} · ${programTypeLabels[program.type]}`}
        title={program.title}
        lead={program.subtitle || undefined}
        image={heroImage}
      />
      <section className="section">
        <div className="ff-container detail-grid">
          <div>
            <div className="prose">
              {(program.description || '').split('\n').filter(Boolean).map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            {sessions.length > 0 && (
              <>
                <h2 className="ff-section-title" style={{ fontSize: 'clamp(26px,2.6vw,36px)', marginTop: 30 }}>
                  Időpontok
                </h2>
                <SessionPicker items={toPickerItems(sessions)} showFilters={!isOnlineMembership && sessions.length > 3} showPillarFilter={false} />
              </>
            )}
          </div>
          <aside className="side-card">
            <h2>Részletek</h2>
            <ul className="facts">
              <li>
                <span>Terület</span>
                <span>{pillar.short}</span>
              </li>
              {program.location && (
                <li>
                  <span>Helyszín</span>
                  <span>{program.location}</span>
                </li>
              )}
              <li>
                <span>Díj</span>
                <span>{priceLabel(program)}</span>
              </li>
              {program.capacity && (
                <li>
                  <span>Létszám</span>
                  <span>legfeljebb {program.capacity} fő</span>
                </li>
              )}
            </ul>
            {isOnlineMembership ? (
              <Link href="/tagsag" className={btnClass}>
                Csatlakozom a tagsággal
              </Link>
            ) : program.registration_open && sessions.length === 0 ? (
              <Link href={`/jelentkezes/${program.slug}`} className={btnClass}>
                {program.price_huf == null ? 'Előjelentkezem' : 'Jelentkezem'}
              </Link>
            ) : program.registration_open ? (
              <p className="session-meta">Jelöld be a listában az alkalmakat, amelyekre jönnél; egyszerre többre is jelentkezhetsz.</p>
            ) : (
              <Link href={`/kapcsolat?tema=${encodeURIComponent(program.title)}`} className="ff-btn ff-btn--outline-dark ff-btn--block">
                Érdeklődöm
              </Link>
            )}
            {program.price_huf == null && program.registration_open && (
              <p className="session-meta" style={{ marginTop: 12 }}>
                Az előjelentkezés díjmentes és nem kötelez semmire. Az árról és az indulásról e-mailben értesítünk.
              </p>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
