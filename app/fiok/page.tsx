import type { Metadata } from 'next';
import Link from 'next/link';
import { requireUser, getProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { ProfileForm } from '@/components/ProfileForm';
import { formatDate, formatDateTime, formatHuf } from '@/lib/format';
import { cancelBooking, cancelRegistration, cancelSubscription } from '@/app/actions/checkout';
import { signOut } from '@/app/actions/auth';
import { StatusChip } from '@/components/StatusChip';
import { CartClearer } from '@/components/CartClearer';
import { DeleteAccountForm } from '@/components/DeleteAccountForm';
import { coachingTypes, type Booking, type Payment, type Registration, type Subscription } from '@/lib/types';

export const metadata: Metadata = { title: 'Fiókom', robots: { index: false } };

const okMessages: Record<string, string> = {
  jelentkezes: 'Megkaptuk a jelentkezésed, a visszaigazolást e-mailben is elküldtük.',
  foglalas: 'Lefoglaltad az időpontot, a visszaigazolást e-mailben is elküldtük.',
  lemondva: 'A lemondást rögzítettük.'
};


export default async function AccountPage({ searchParams }: { searchParams: Promise<{ ok?: string; fizetes?: string; hiba?: string; kosar?: string }> }) {
  const user = await requireUser('/fiok');
  const { ok, fizetes, hiba, kosar } = await searchParams;
  const supabase = (await createClient())!;
  const profile = await getProfile();
  const [{ data: subs }, { data: regs }, { data: bookings }, { data: payments }] = await Promise.all([
    supabase.from('subscriptions').select('*, plan:plans(*)').order('created_at', { ascending: false }),
    supabase.from('registrations').select('*, program:programs(*), session:sessions(*)').order('created_at', { ascending: false }).limit(50),
    supabase.from('bookings').select('*, slot:coaching_slots(*), service:coaching_services(*)').order('created_at', { ascending: false }).limit(30),
    supabase.from('payments').select('*').eq('status', 'paid').order('paid_at', { ascending: false }).limit(30)
  ]);
  const activeSub = (subs as Subscription[] | null)?.find((s) => ['active', 'past_due'].includes(s.status));
  const registrations = (regs as Registration[]) || [];
  const myBookings = (bookings as Booking[]) || [];
  const materialPrograms = registrations.filter((r) => r.status === 'confirmed' && r.program && coachingTypes.includes(r.program.type));

  return (
    <div className="page-plain">
      <div className="ff-container">
        <div className="panel-head">
          <h1 className="ff-section-title" style={{ fontSize: 44, marginBottom: 0 }}>
            Szia{profile?.full_name ? `, ${profile.full_name.split(' ').slice(-1)[0]}` : ''}!
          </h1>
          <form action={signOut}>
            <button className="ff-btn ff-btn--outline-dark ff-btn--small">Kijelentkezés</button>
          </form>
        </div>
        {(kosar === 'urit' || fizetes === 'siker') && <CartClearer />}
        {ok && okMessages[ok] && <div className="notice notice--ok">{okMessages[ok]}</div>}
        {fizetes === 'siker' && <div className="notice notice--ok">Köszönjük, a fizetés sikeres! A visszaigazolás pár percen belül megérkezik e-mailben.</div>}
        {fizetes === 'atutalas' && <div className="notice">A fizetési tudnivalókat e-mailben elküldtük. Az utalás beérkezése után visszaigazoljuk.</div>}
        {hiba === 'admin' && <div className="notice notice--warn">Az adminfelülethez nincs jogosultságod.</div>}

        <section className="panel">
          <div className="panel-head">
            <h2>Online torna tagság</h2>
            {activeSub ? <span className="status-chip status-chip--active">Aktív</span> : <span className="status-chip status-chip--inactive">Nincs aktív tagság</span>}
          </div>
          {activeSub ? (
            <>
              <p style={{ marginBottom: 12 }}>
                {activeSub.plan?.name} · {formatHuf(activeSub.plan?.price_huf)} / hó
                {activeSub.started_at && <> · Tag {formatDate(activeSub.started_at)} óta</>}
                {activeSub.current_period_end && (
                  <> · {activeSub.cancel_at_period_end ? 'Lejár' : 'Következő megújítás'}: {formatDate(activeSub.current_period_end)}</>
                )}
              </p>
              {activeSub.status === 'past_due' && <div className="notice notice--warn">A legutóbbi levonás nem sikerült. Ellenőrizd a kártyádat.</div>}
              <div className="actions">
                <Link href="/videotar/edzesek" className="ff-btn ff-btn--lime ff-btn--small">Videótár</Link>
                {!activeSub.cancel_at_period_end && (
                  <form action={cancelSubscription}>
                    <input type="hidden" name="subscription_id" value={activeSub.id} />
                    <button className="ff-btn ff-btn--danger ff-btn--small">Lemondás a hónap végével</button>
                  </form>
                )}
              </div>
              {!profile?.fb_name && <p className="session-meta" style={{ marginTop: 12 }}>Add meg lent a Facebook-neved, hogy hozzáadhassunk a zárt LIVE csoporthoz.</p>}
            </>
          ) : (
            <Link href="/tagsag" className="ff-btn ff-btn--lime ff-btn--small">Csatlakozom</Link>
          )}
        </section>

        <section className="panel">
          <h2>Jelentkezéseim</h2>
          {registrations.length === 0 ? (
            <p className="empty">
              Még nincs jelentkezésed. <Link href="/naptar">Nézd meg az eseménynaptárt</Link>.
            </p>
          ) : (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr><th>Program</th><th>Időpont</th><th>Állapot</th><th></th></tr>
                </thead>
                <tbody>
                  {registrations.map((r) => {
                    const future = !r.session || new Date(r.session.starts_at) > new Date();
                    return (
                      <tr key={r.id}>
                        <td><Link href={`/program/${r.program?.slug}`}>{r.program?.title}</Link></td>
                        <td>{r.session ? formatDateTime(r.session.starts_at) : 'időpont hamarosan'}</td>
                        <td><StatusChip status={r.status} /></td>
                        <td>
                          {future && r.status !== 'cancelled' && (
                            <form action={cancelRegistration}>
                              <input type="hidden" name="registration_id" value={r.id} />
                              <button className="ff-btn ff-btn--danger ff-btn--small">Lemondom</button>
                            </form>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {materialPrograms.length > 0 && (
          <section className="panel">
            <h2>Képzési anyagaim</h2>
            <ul style={{ listStyle: 'none', display: 'grid', gap: 8 }}>
              {materialPrograms.map((r) => (
                <li key={r.id}>
                  <Link href={`/kepzesek/${r.program?.slug}`} className="link-arrow">{r.program?.title} – anyagok &rarr;</Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {myBookings.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <h2>Coaching időpontjaim</h2>
          </div>
          {myBookings.length === 0 ? (
            <p className="empty">Nincs foglalt időpontod.</p>
          ) : (
            <table className="data-table">
              <tbody>
                {myBookings.map((b) => {
                  const cancellable = b.status !== 'cancelled' && b.slot && new Date(b.slot.starts_at).getTime() - Date.now() > 24 * 3600000;
                  return (
                    <tr key={b.id}>
                      <td>{b.slot && formatDateTime(b.slot.starts_at)}</td>
                      <td>{b.mode === 'online' ? 'Online' : 'Személyesen'}</td>
                      <td><StatusChip status={b.status} /></td>
                      <td>
                        {cancellable && (
                          <form action={cancelBooking}>
                            <input type="hidden" name="booking_id" value={b.id} />
                            <button className="ff-btn ff-btn--danger ff-btn--small">Lemondom</button>
                          </form>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
        )}

        <section className="panel">
          <h2>Fizetéseim</h2>
          {!payments?.length ? (
            <p className="empty">Még nincs fizetésed.</p>
          ) : (
            <table className="data-table">
              <tbody>
                {(payments as Payment[]).map((p) => (
                  <tr key={p.id}>
                    <td>{p.paid_at && formatDate(p.paid_at)}</td>
                    <td>{p.description}</td>
                    <td>{formatHuf(p.amount_huf)}</td>
                    <td>{p.invoice_url ? <a href={p.invoice_url} target="_blank" rel="noopener noreferrer">Számla</a> : p.invoice_number || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="panel">
          <h2>Adataim</h2>
          {profile && <ProfileForm profile={profile} />}
          <p className="session-meta" style={{ marginTop: 14 }}>
            Belépési e-mail: {user.email} · <Link href="/jelszo">Jelszó módosítása</Link>
          </p>
        </section>

        <section className="panel">
          <h2>Fiók törlése</h2>
          <DeleteAccountForm />
        </section>
      </div>
    </div>
  );
}
