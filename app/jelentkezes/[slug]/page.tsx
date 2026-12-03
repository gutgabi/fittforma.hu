import type { Metadata } from 'next';
import Link from 'next/link';
import { PageTheme } from '@/components/PageTheme';
import { notFound } from 'next/navigation';
import { RegistrationForm } from '@/components/RegistrationForm';
import { DemoNotice } from '@/components/DemoNotice';
import { priceLabel } from '@/components/ProgramCard';
import { getProgramBySlug, getUpcomingSessions } from '@/lib/data';
import { getProfile } from '@/lib/auth';
import { formatDateTime } from '@/lib/format';
import { isSupabaseConfigured, pillars } from '@/lib/config';

export const metadata: Metadata = { title: 'Jelentkezés', robots: { index: false } };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ alkalom?: string }> };

export default async function RegisterPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { alkalom } = await searchParams;
  const program = await getProgramBySlug(slug);
  if (!program || !program.is_published) notFound();
  const [sessions, profile] = await Promise.all([getUpcomingSessions({ programId: program.id, days: 60 }), getProfile()]);
  const path = `/jelentkezes/${slug}${alkalom ? `?alkalom=${alkalom}` : ''}`;
  const options = sessions.map((s) => {
    const cap = s.capacity ?? program.capacity;
    return { id: s.id, label: `${formatDateTime(s.starts_at)}${s.location ? ' · ' + s.location : ''}`, full: cap != null && (s.confirmed_count ?? 0) >= cap };
  });

  return (
    <div className="page-plain">
      {program.pillar === 'coaching' && <PageTheme theme="coaching" />}
      <div className="ff-container detail-grid">
        <div className="form-card form-card--wide">
          <span className={`ff-section-eyebrow eyebrow-${program.pillar}`}>{pillars[program.pillar].short}</span>
          <h1 className="ff-section-title" style={{ fontSize: 40 }}>
            Jelentkezés: {program.title}
          </h1>
          <DemoNotice />
          {!program.registration_open ? (
            <p>Erre a programra jelenleg nem lehet jelentkezni.</p>
          ) : !profile && isSupabaseConfigured ? (
            <div>
              <p style={{ marginBottom: 16 }}>A jelentkezéshez lépj be, vagy hozz létre egy fiókot. Így a visszaigazolást és a későbbi anyagokat is egy helyen éred el.</p>
              <div className="ff-btn-Group">
                <Link href={`/belepes?next=${encodeURIComponent(path)}`} className="ff-btn ff-btn--lime">Belépés</Link>
                <Link href={`/regisztracio?next=${encodeURIComponent(path)}`} className="ff-btn ff-btn--outline-dark">Regisztráció</Link>
              </div>
            </div>
          ) : (
            <RegistrationForm
              programId={program.id}
              sessions={options}
              selectedSession={alkalom}
              phone={profile?.phone}
              paid={program.price_huf != null && program.price_huf > 0}
              accent={program.pillar === 'coaching' ? 'turquoise' : 'lime'}
            />
          )}
        </div>
        <aside className="side-card">
          <h2>{program.title}</h2>
          <ul className="facts">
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
          </ul>
          <p className="session-meta">
            {program.price_huf
              ? 'A helyed a sikeres bankkártyás fizetéssel lesz biztos. A visszaigazolást e-mailben küldjük.'
              : 'A jelentkezés díjmentes. A visszaigazolást e-mailben küldjük, a részletekkel pedig hamarosan keresünk.'}
          </p>
        </aside>
      </div>
    </div>
  );
}
