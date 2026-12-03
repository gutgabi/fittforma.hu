import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { DemoNotice } from '@/components/DemoNotice';
import { getPlans } from '@/lib/data';
import { getSessionUser, hasActiveSubscription } from '@/lib/auth';
import { formatHuf } from '@/lib/format';
import { startSubscription } from '@/app/actions/checkout';

export const metadata: Metadata = {
  title: 'Online torna tagság',
  description: 'Heti 2 élő edzés a zárt Facebook-csoportban és korlátlan Videótár havi tagsággal.'
};

export default async function MembershipPage({ searchParams }: { searchParams: Promise<{ fizetes?: string; hiba?: string }> }) {
  const { fizetes, hiba } = await searchParams;
  const [plans, user, active] = await Promise.all([getPlans(), getSessionUser(), hasActiveSubscription()]);

  return (
    <>
      <PageHero
        eyebrow="Online torna + Videótár"
        title="Tagság"
        lead="Tornázz élőben a zárt Facebook-csoportban, és nézd vissza a felvételeket bármikor a Videótárban."
        image="/assets/images/ff-online-3.jpg"
        position="center 45%"
      />
      <section className="section">
        <div className="ff-container detail-grid">
          <div className="prose">
            <h2>Hogyan működik?</h2>
            <ol style={{ margin: '0 0 14px 20px', lineHeight: 1.7 }}>
              <li>Regisztrálj vagy lépj be a fiókodba.</li>
              <li>Fizesd ki a havi tagságot bankkártyával. A tagság havonta automatikusan megújul.</li>
              <li>A Videótár azonnal megnyílik, a zárt Facebook-csoporthoz pedig hozzáadunk (add meg a Facebook-neved a fiókodban).</li>
            </ol>
            <h2>Mit kapsz?</h2>
            <ul>
              <li>Heti 2 élő edzés a „Gut Gabi ONLINE Fitt Forma LIVE” zárt Facebook-csoportban</li>
              <li>A korábbi edzések felvételei kategóriák és időtartam szerint rendezve</li>
              <li>Kedvencek mentése, fejezetekre bontott videók, eszközlista</li>
            </ul>
            <p>A tagságot a Fiókom oldalon bármikor lemondhatod; ilyenkor a kifizetett hónap végéig megmarad a hozzáférésed.</p>
          </div>
          <aside className="side-card">
            <DemoNotice />
            {fizetes === 'megszakitva' && <div className="notice notice--warn">A fizetés megszakadt, nem terheltünk.</div>}
            {hiba && <div className="notice notice--warn">{hiba}</div>}
            {plans.map((plan) => (
              <div key={plan.id}>
                <h3>{plan.name}</h3>
                <p className="stat-value" style={{ marginBottom: 6 }}>
                  {formatHuf(plan.price_huf)}
                </p>
                <p className="session-meta" style={{ marginBottom: 18 }}>
                  havonta · {plan.description}
                </p>
                {active ? (
                  <Link href="/videotar/edzesek" className="ff-btn ff-btn--lime ff-btn--block">
                    Aktív tagságod van – irány a Videótár
                  </Link>
                ) : user ? (
                  <form action={startSubscription}>
                    <input type="hidden" name="plan_id" value={plan.id} />
                    <label className="form-check" style={{ marginBottom: 14 }}>
                      <input type="checkbox" name="consent" required />
                      <span>
                        Elfogadom az <Link href="/aszf">ÁSZF</Link>-et, és kérem a digitális tartalom azonnali elérését; tudomásul
                        veszem, hogy így az elállási jogomat elveszítem.
                      </span>
                    </label>
                    <button type="submit" className="ff-btn ff-btn--lime ff-btn--block">
                      Tovább a fizetéshez
                    </button>
                  </form>
                ) : (
                  <Link href={`/regisztracio?next=/tagsag`} className="ff-btn ff-btn--lime ff-btn--block">
                    Regisztrálok és csatlakozom
                  </Link>
                )}
              </div>
            ))}
            {!user && (
              <p className="session-meta" style={{ marginTop: 12 }}>
                Van már fiókod? <Link href="/belepes?next=/tagsag">Belépés</Link>
              </p>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
