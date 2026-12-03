import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { ProgramCard } from '@/components/ProgramCard';
import { SessionPicker } from '@/components/SessionPicker';
import { toPickerItems } from '@/lib/picker';
import { getPrograms, getUpcomingSessions } from '@/lib/data';
import { sportTypes, type Pillar } from '@/lib/types';

export const metadata: Metadata = {
  title: 'Időpontok és jelentkezés',
  description: 'A csoportos edzések és rendezvények időpontjai egy helyen, online jelentkezéssel.'
};

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ pillar?: string }> }) {
  const { pillar: raw } = await searchParams;
  const pillar: Pillar | undefined = raw === 'sport' || raw === 'coaching' ? raw : undefined;
  const [sessions, programs] = await Promise.all([getUpcomingSessions({ days: 60 }), getPrograms()]);
  // Időpont nélküli, de jelentkezhető programok (pl. táborok, képzések) külön blokkban
  const scheduledIds = new Set(sessions.map((s) => s.program_id));
  const unscheduled = programs.filter(
    (p) => !scheduledIds.has(p.id) && p.type !== 'online_torna' && sportTypes.includes(p.type)
  );

  return (
    <>
      <PageHero
        eyebrow="Csoportos edzések · rendezvények · táborok"
        title="Időpontok és jelentkezés"
        lead="Válaszd ki, ami Neked szól, és jelentkezz online. A visszaigazolást e-mailben küldjük."
        image="/assets/images/hero-gabi-2.jpg"
        position="right center"
      />
      <section className="section tone-white">
        <div className="ff-container">
          <h2 className="ff-section-title" style={{ fontSize: 'clamp(28px,3vw,42px)' }}>
            Válaszd ki az alkalmakat
          </h2>
          <p className="ff-section-lead" style={{ marginBottom: 22 }}>
            Jelöld be az összes alkalmat, amelyre jönnél, akár több hétre előre is. A végén egyetlen fizetéssel jelentkezel mindegyikre.
          </p>
          <SessionPicker items={toPickerItems(sessions)} initialPillar={pillar} showPillarFilter={false} />
        </div>
      </section>
      {unscheduled.length > 0 && (
        <section className="section tone-cream">
          <div className="ff-container">
            <div className="section-head">
              <div>
                <span className="ff-section-eyebrow">Előjelentkezés</span>
                <h2 className="ff-section-title" style={{ fontSize: 'clamp(28px,3vw,42px)' }}>
                  Hamarosan induló programok
                </h2>
                <p className="ff-section-lead">
                  Ezeknél a programoknál az időpontokat hamarosan meghirdetjük. Jelentkezz most, és elsőként értesítünk.
                </p>
              </div>
            </div>
            <div className="card-grid">
              {unscheduled.map((p) => (
                <ProgramCard key={p.id} program={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
