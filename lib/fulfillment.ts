import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmail, notifyAdmin } from '@/lib/email';
import { issueInvoice } from '@/lib/invoices';
import { formatDateTime, formatHuf } from '@/lib/format';
import { site } from '@/lib/config';

type Db = ReturnType<typeof createAdminClient>;

/** Egy fizetés sikeres lett: a hozzá tartozó tételt véglegesítjük és visszaigazolunk. */
export async function markPaymentPaid(
  paymentId: string,
  extra: { providerRef?: string; periodStart?: string; periodEnd?: string; subscriptionRef?: string; customerRef?: string } = {}
) {
  const db = createAdminClient();
  const { data: payment } = await db.from('payments').select('*').eq('id', paymentId).single();
  if (!payment || payment.status === 'paid') return; // idempotens

  await db
    .from('payments')
    .update({ status: 'paid', paid_at: new Date().toISOString(), ...(extra.providerRef ? { provider_ref: extra.providerRef } : {}) })
    .eq('id', paymentId);

  const profile = await getProfile(db, payment.user_id);

  if (payment.kind === 'registration') await confirmRegistration(db, payment.ref_id, true);
  if (payment.kind === 'registrations') await confirmRegistrationGroup(db, paymentId, true);
  if (payment.kind === 'booking') await confirmBooking(db, payment.ref_id, true);
  if (payment.kind === 'subscription') {
    const periodEnd = extra.periodEnd || new Date(Date.now() + 31 * 86400000).toISOString();
    const { data: current } = await db.from('subscriptions').select('started_at').eq('id', payment.ref_id).single();
    const nowIso = new Date().toISOString();
    await db
      .from('subscriptions')
      .update({
        status: 'active',
        started_at: current?.started_at || nowIso,
        current_period_start: extra.periodStart || nowIso,
        current_period_end: periodEnd,
        expiry_reminder_sent_at: null,
        updated_at: new Date().toISOString(),
        ...(extra.subscriptionRef ? { provider_ref: extra.subscriptionRef } : {}),
        ...(extra.customerRef ? { provider_customer: extra.customerRef } : {})
      })
      .eq('id', payment.ref_id);
    if (profile?.email) {
      await sendEmail({
        to: profile.email,
        subject: 'Aktív lett a FittForma tagságod',
        heading: 'Üdv a FittForma közösségben!',
        lines: [
          'A havi tagságod aktív: a Videótár azonnal elérhető, az élő edzésekhez pedig hamarosan hozzáadunk a zárt Facebook-csoporthoz.',
          'A tagság havonta automatikusan megújul; a Fiókom oldalon bármikor lemondhatod.'
        ],
        cta: { label: 'Irány a Videótár', href: `${site.url}/videotar/edzesek` }
      });
    }
    await notifyAdmin('Új vagy megújult tagság', [
      `${profile?.full_name || ''} (${profile?.email || ''})`,
      `Facebook-név: ${profile?.fb_name || 'nincs megadva'} – add hozzá a zárt csoporthoz, ha új tag.`
    ]);
  }

  const invoice = await issueInvoice({
    buyerName: profile?.full_name || profile?.email || 'Vásárló',
    buyerEmail: profile?.email || '',
    itemName: payment.description || payment.kind,
    amountHuf: payment.amount_huf
  });
  if (invoice) {
    await db.from('payments').update({ invoice_number: invoice.number, invoice_url: invoice.url }).eq('id', paymentId);
  }
}

/** Lejárt vagy megszakított fizetés: a lefoglalt helyet felszabadítjuk. */
export async function releasePayment(paymentId: string) {
  const db = createAdminClient();
  const { data: payment } = await db.from('payments').select('*').eq('id', paymentId).single();
  if (!payment || payment.status !== 'pending') return;
  await db.from('payments').update({ status: 'failed' }).eq('id', paymentId);
  if (payment.kind === 'registration') {
    await db.from('registrations').update({ status: 'cancelled' }).eq('id', payment.ref_id).eq('status', 'pending_payment');
  }
  if (payment.kind === 'registrations') {
    await db.from('registrations').update({ status: 'cancelled' }).eq('payment_id', paymentId).eq('status', 'pending_payment');
  }
  if (payment.kind === 'booking') {
    const { data: booking } = await db.from('bookings').select('slot_id, status').eq('id', payment.ref_id).single();
    if (booking?.status === 'pending_payment') {
      await db.from('bookings').update({ status: 'cancelled' }).eq('id', payment.ref_id);
      await db.from('coaching_slots').update({ is_booked: false }).eq('id', booking.slot_id);
    }
  }
  if (payment.kind === 'subscription') {
    await db.from('subscriptions').update({ status: 'expired' }).eq('id', payment.ref_id).eq('status', 'pending');
  }
}

export async function confirmRegistration(db: Db, registrationId: string, paid: boolean) {
  const { data: reg } = await db
    .from('registrations')
    .update({ status: 'confirmed' })
    .eq('id', registrationId)
    .select('*, program:programs(*), session:sessions(*)')
    .single();
  if (!reg) return;
  const when = reg.session ? formatDateTime(reg.session.starts_at) : null;
  const where = reg.session?.location || reg.program?.location;
  await sendEmail({
    to: reg.email,
    subject: `Visszaigazolás: ${reg.program?.title}`,
    heading: 'Megkaptuk a jelentkezésedet!',
    lines: [
      `Program: ${reg.program?.title}`,
      ...(when ? [`Időpont: ${when}`] : []),
      ...(where ? [`Helyszín: ${where}`] : []),
      paid ? 'A fizetés sikeres volt, a helyed biztosítva van.' : 'A jelentkezésed rögzítettük; a részletekkel hamarosan keresünk.',
      'Ha mégsem tudsz eljönni, a Fiókom oldalon lemondhatod.'
    ],
    cta: { label: 'Fiókom megnyitása', href: `${site.url}/fiok` }
  });
  await notifyAdmin(`Új jelentkezés: ${reg.program?.title}`, [
    `${reg.full_name} · ${reg.email} · ${reg.phone || ''}`,
    ...(when ? [`Alkalom: ${when}`] : []),
    ...(reg.note ? [`Megjegyzés: ${reg.note}`] : [])
  ]);
}

/** Több alkalom egy fizetéssel: mindet visszaigazoljuk, és EGY összesítő e-mailt küldünk. */
export async function confirmRegistrationGroup(db: Db, paymentId: string | null, paid: boolean, ids?: string[]) {
  let q = db.from('registrations').update({ status: 'confirmed' });
  q = paymentId ? q.eq('payment_id', paymentId) : q.in('id', ids || []);
  const { data: regs } = await q.neq('status', 'cancelled').select('*, program:programs(title, location), session:sessions(starts_at, location)');
  if (!regs?.length) return;
  const sorted = [...regs].sort((a, b) => String(a.session?.starts_at).localeCompare(String(b.session?.starts_at)));
  const lines = sorted.map(
    (r) => `${r.session ? formatDateTime(r.session.starts_at) : 'időpont hamarosan'} – ${r.program?.title}${r.session?.location || r.program?.location ? ` (${r.session?.location || r.program?.location})` : ''}`
  );
  await sendEmail({
    to: sorted[0].email,
    subject: `Visszaigazolás: ${regs.length} alkalom`,
    heading: 'Megkaptuk a jelentkezésedet!',
    lines: [
      paid ? 'A fizetés sikeres volt, a helyeid biztosítva vannak:' : 'Az alábbi alkalmakra rögzítettük a jelentkezésed:',
      ...lines,
      'Ha valamelyikre mégsem tudsz eljönni, a Fiókom oldalon egyenként lemondhatod.'
    ],
    cta: { label: 'Fiókom megnyitása', href: `${site.url}/fiok` }
  });
  await notifyAdmin(`Új jelentkezés: ${regs.length} alkalom`, [`${sorted[0].full_name} · ${sorted[0].email} · ${sorted[0].phone || ''}`, ...lines]);
}

export async function confirmBooking(db: Db, bookingId: string, paid: boolean) {
  const { data: booking } = await db
    .from('bookings')
    .update({ status: 'confirmed' })
    .eq('id', bookingId)
    .select('*, slot:coaching_slots(*), service:coaching_services(*)')
    .single();
  if (!booking) return;
  const profile = await getProfile(db, booking.user_id);
  const when = formatDateTime(booking.slot.starts_at);
  if (profile?.email) {
    await sendEmail({
      to: profile.email,
      subject: 'Coaching időpont visszaigazolás',
      heading: 'Lefoglaltad az időpontot!',
      lines: [
        `${booking.service?.title}: ${when}`,
        `Forma: ${booking.mode === 'online' ? 'online (a linket e-mailben küldjük)' : 'személyesen'}`,
        paid ? `Fizetve: ${formatHuf(booking.service?.price_huf)}` : '',
        'Ha módosítanál, kérlek legalább 24 órával előtte jelezd.'
      ].filter(Boolean)
    });
  }
  await notifyAdmin('Új coaching foglalás', [
    `${profile?.full_name || ''} (${profile?.email || ''}, ${profile?.phone || ''})`,
    `${when} · ${booking.mode}`,
    ...(booking.note ? [`Megjegyzés: ${booking.note}`] : [])
  ]);
}

async function getProfile(db: Db, userId: string | null) {
  if (!userId) return null;
  const { data } = await db.from('profiles').select('*').eq('id', userId).single();
  return data as { full_name: string | null; email: string | null; phone: string | null; fb_name: string | null } | null;
}
