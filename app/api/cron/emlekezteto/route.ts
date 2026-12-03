import { NextResponse, type NextRequest } from 'next/server';
import { env, site } from '@/lib/config';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendEmail } from '@/lib/email';
import { formatDateTime } from '@/lib/format';

/**
 * Emlékeztető e-mailek a következő 24 óra alkalmairól és coaching időpontjairól.
 * Óránként hívandó (Vercel Cron, Railway cron vagy cron-job.org), fejlécben:
 *   Authorization: Bearer <CRON_SECRET>
 */
export async function GET(req: NextRequest) {
  if (!env.cronSecret || req.headers.get('authorization') !== `Bearer ${env.cronSecret}`) {
    return NextResponse.json({ error: 'Nincs jogosultság' }, { status: 401 });
  }
  const db = createAdminClient();
  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 3600000).toISOString();
  let sent = 0;

  // Programalkalmak
  const { data: sessions } = await db
    .from('sessions')
    .select('id, starts_at, location, program:programs(title, location)')
    .eq('is_cancelled', false)
    .is('reminder_sent_at', null)
    .gte('starts_at', now.toISOString())
    .lte('starts_at', in24h);
  for (const s of sessions || []) {
    const program = s.program as unknown as { title: string; location: string | null } | null;
    const { data: regs } = await db.from('registrations').select('email, full_name').eq('session_id', s.id).eq('status', 'confirmed');
    for (const r of regs || []) {
      await sendEmail({
        to: r.email,
        subject: `Emlékeztető: ${program?.title}`,
        heading: 'Holnap találkozunk!',
        lines: [`${program?.title}`, formatDateTime(s.starts_at), s.location || program?.location || ''].filter(Boolean),
        cta: { label: 'Jelentkezéseim', href: `${site.url}/fiok` }
      });
      sent++;
    }
    await db.from('sessions').update({ reminder_sent_at: now.toISOString() }).eq('id', s.id);
  }

  // Coaching időpontok
  const { data: bookings } = await db
    .from('bookings')
    .select('id, mode, user_id, slot:coaching_slots!inner(starts_at)')
    .eq('status', 'confirmed')
    .is('reminder_sent_at', null)
    .gte('slot.starts_at', now.toISOString())
    .lte('slot.starts_at', in24h);
  for (const b of bookings || []) {
    const slot = b.slot as unknown as { starts_at: string };
    const { data: profile } = await db.from('profiles').select('email').eq('id', b.user_id).single();
    if (profile?.email) {
      await sendEmail({
        to: profile.email,
        subject: 'Emlékeztető: coaching időpont',
        heading: 'Hamarosan találkozunk',
        lines: [`Coaching: ${formatDateTime(slot.starts_at)}`, b.mode === 'online' ? 'Online alkalom.' : 'Személyes alkalom.']
      });
      sent++;
    }
    await db.from('bookings').update({ reminder_sent_at: now.toISOString() }).eq('id', b.id);
  }

  // Tagságok: lejárt időszak lezárása, és emlékeztető 3 nappal a nem automatikusan megújuló tagságok lejárta előtt
  await db
    .from('subscriptions')
    .update({ status: 'expired', updated_at: now.toISOString() })
    .in('status', ['active', 'past_due', 'canceled'])
    .lt('current_period_end', new Date(now.getTime() - 3 * 86400000).toISOString())
    .neq('status', 'expired');
  const in3d = new Date(now.getTime() + 3 * 86400000).toISOString();
  const { data: expiring } = await db
    .from('subscriptions')
    .select('id, user_id, current_period_end, provider, cancel_at_period_end')
    .eq('status', 'active')
    .is('expiry_reminder_sent_at', null)
    .gte('current_period_end', now.toISOString())
    .lte('current_period_end', in3d);
  for (const sub of expiring || []) {
    if (sub.provider === 'stripe' && !sub.cancel_at_period_end) continue; // automatikusan megújul
    const { data: profile } = await db.from('profiles').select('email').eq('id', sub.user_id).single();
    if (profile?.email) {
      await sendEmail({
        to: profile.email,
        subject: 'Hamarosan lejár a FittForma tagságod',
        heading: 'Hamarosan lejár a tagságod',
        lines: [
          `A tagságod ${formatDateTime(sub.current_period_end!)} napon lejár.`,
          'Ha szeretnéd tovább használni a Videótárat és az élő edzéseket, hosszabbítsd meg a tagságot.'
        ],
        cta: { label: 'Tagság megújítása', href: `${site.url}/tagsag` }
      });
      sent++;
    }
    await db.from('subscriptions').update({ expiry_reminder_sent_at: now.toISOString() }).eq('id', sub.id);
  }

  // Lejárt, ki nem fizetett tételek takarítása (ha a fizetési oldal elhagyása után nem jött esemény)
  const stale = new Date(now.getTime() - 2 * 3600000).toISOString();
  const { data: pending } = await db.from('payments').select('id').eq('status', 'pending').lt('created_at', stale).neq('provider', 'manual');
  const { releasePayment } = await import('@/lib/fulfillment');
  for (const p of pending || []) await releasePayment(p.id);

  return NextResponse.json({ ok: true, sent, released: pending?.length || 0 });
}
