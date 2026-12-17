import type { Metadata } from 'next';
import { PageHero } from '@/components/PageHero';
import { ContactForm } from '@/components/ContactForm';
import { inline } from '@/lib/cms/rich';
import { getSections } from '@/lib/cms/store';
import { contactBox, contactHero, contactInfo } from '@/lib/cms/schema';

const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;

export const metadata: Metadata = {
  title: 'Kapcsolat',
  description: 'Jelentkezés, érdeklődés, kapcsolatfelvétel.'
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ tema?: string }> }) {
  const [{ tema }, c] = await Promise.all([searchParams, getSections({ hero: contactHero, box: contactBox, info: contactInfo })]);
  return (
    <>
      <PageHero
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        lead={c.hero.lead}
        image={c.hero.image}
        position={c.hero.focus}
        align="right"
      />
      <section className="section" id="elerhetosegek">
        <div className="ff-container detail-grid">
          <ContactForm defaultTopic={tema} />
          <aside className="side-card">
            <h2>{c.box.title}</h2>
            <ul className="facts">
              <li>
                <span>E-mail</span>
                <span>
                  <a href={`mailto:${c.info.email}`}>{c.info.email}</a>
                </span>
              </li>
              <li>
                <span>Telefon</span>
                <span>
                  <a href={telHref(c.info.phone)}>{c.info.phone}</a>
                </span>
              </li>
            </ul>
            {c.box.note && <p className="session-meta" style={{ marginTop: 14 }}>{inline(c.box.note)}</p>}
          </aside>
        </div>
      </section>
    </>
  );
}
