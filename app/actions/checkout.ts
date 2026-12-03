'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { startCheckout } from '@/lib/payments';
import { confirmBooking, confirmRegistration, confirmRegistrationGroup } from '@/lib/fulfillment';
import { env, isSupabaseConfigured } from '@/lib/config';
import { getStripe } from '@/lib/stripe';
import { formatDateTime } from '@/lib/format';
import type { FormState } from '@/app/actions/public';

async function currentUser() {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  return { user, profile };
}

// ------------------------------------------------------------------ Tagság
export async function startSubscription(formData: FormData) {
  if (!isSupabaseConfigured) redirect('/tagsag?hiba=' + encodeURIComponent('Bemutató mód: a fizetés még nincs bekötve.'));
  const me = await currentUser();
  if (!me) redirect('/belepes?next=/tagsag');
  if (formData.get('consent') !== 'on') redirect('/tagsag?hiba=' + encodeURIComponent('Fogadd el a feltételeket a folytatáshoz.'));

  const db = createAdminClient();
  const { data: plan } = await db.from('plans').select('*').eq('id', String(formData.get('plan_id'))).eq('is_active', true).single();
  if (!plan) redirect('/tagsag?hiba=' + encodeURIComponent('A csomag nem elérhető.'));

  const { data: sub } = await db
    .from('subscriptions')
    .insert({ user_id: me.user.id, plan_id: plan.id, status: 'pending', provider: env.paymentProvider })
    .select('id')
    .single();

  const url = await startCheckout({
    kind: 'subscription',
    refId: sub!.id,
    userId: me.user.id,
    email: me.user.email!,
    name: me.profile?.full_name || '',
    amountHuf: plan.price_huf,
    description: `FittForma ${plan.name}`,
    successPath: '/fiok',
    cancelPath: '/tagsag'
  });
  redirect(url);
}

export async function cancelSubscription(formData: FormData) {
  const me = await currentUser();
  if (!me) redirect('/belepes?next=/fiok');
  const db = createAdminClient();
  const { data: sub } = await db
    .from('subscriptions')
    .select('*')
    .eq('id', String(formData.get('subscription_id')))
    .eq('user_id', me.user.id)
    .single();
  if (sub?.provider === 'stripe' && sub.provider_ref) {
    await getStripe().subscriptions.update(sub.provider_ref, { cancel_at_period_end: true });
  }
  if (sub) await db.from('subscriptions').update({ cancel_at_period_end: true, canceled_at: new Date().toISOString() }).eq('id', sub.id);
  revalidatePath('/fiok');
  redirect('/fiok?ok=lemondva');
}

// ------------------------------------------------------------------ Programjelentkezés
export async function registerForProgram(_: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: 'Bemutató mód: a jelentkezés a Supabase bekötése után működik.' };
  const me = await currentUser();
  if (!me) return { error: 'A jelentkezéshez lépj be.' };
  if (formData.get('consent') !== 'on') return { error: 'Fogadd el az ÁSZF-et és az adatkezelési tájékoztatót.' };

  const db = createAdminClient();
  const programId = String(formData.get('program_id'));
  const sessionId = String(formData.get('session_id') || '') || null;
  const phone = String(formData.get('phone') || '').trim();
  const note = String(formData.get('note') || '').trim();

  const { data: program } = await db.from('programs').select('*').eq('id', programId).single();
  if (!program || !program.is_published || !program.registration_open) return { error: 'Erre a programra most nem lehet jelentkezni.' };

  let capacity: number | null = program.capacity;
  if (sessionId) {
    const { data: session } = await db.from('sessions').select('*').eq('id', sessionId).eq('program_id', programId).single();
    if (!session || session.is_cancelled || new Date(session.starts_at) < new Date()) return { error: 'Ez az időpont már nem elérhető.' };
    capacity = session.capacity ?? program.capacity;
  }
  if (capacity != null) {
    const { data: count } = await db.rpc('confirmed_count', { p_program: programId, p_session: sessionId });
    if (Number(count) >= capacity) return { error: 'Sajnos ez az alkalom megtelt.' };
  }

  const paid = program.price_huf != null && program.price_huf > 0;
  const { data: reg, error } = await db
    .from('registrations')
    .insert({
      user_id: me.user.id,
      program_id: programId,
      session_id: sessionId,
      full_name: me.profile?.full_name || me.user.email,
      email: me.user.email,
      phone: phone || me.profile?.phone || null,
      note: note || null,
      status: paid ? 'pending_payment' : 'confirmed'
    })
    .select('id')
    .single();
  if (error || !reg) {
    return { error: error?.code === '23505' ? 'Erre már jelentkeztél.' : 'A jelentkezés nem sikerült, próbáld újra.' };
  }
  if (phone && !me.profile?.phone) await db.from('profiles').update({ phone }).eq('id', me.user.id);

  if (!paid) {
    await confirmRegistration(db, reg.id, false);
    redirect('/fiok?ok=jelentkezes');
  }

  let label = program.title;
  if (sessionId) {
    const { data: s } = await db.from('sessions').select('starts_at').eq('id', sessionId).single();
    if (s) label += ` – ${formatDateTime(s.starts_at)}`;
  }
  const url = await startCheckout({
    kind: 'registration',
    refId: reg.id,
    userId: me.user.id,
    email: me.user.email!,
    name: me.profile?.full_name || '',
    amountHuf: program.price_huf,
    description: label,
    successPath: '/fiok',
    cancelPath: `/program/${program.slug}`,
    holdMinutes: 30
  });
  redirect(url);
}

export async function cancelRegistration(formData: FormData) {
  const me = await currentUser();
  if (!me) redirect('/belepes?next=/fiok');
  const db = createAdminClient();
  const { data: reg } = await db
    .from('registrations')
    .select('*, session:sessions(starts_at)')
    .eq('id', String(formData.get('registration_id')))
    .eq('user_id', me.user.id)
    .single();
  if (reg && (!reg.session || new Date(reg.session.starts_at) > new Date())) {
    await db.from('registrations').update({ status: 'cancelled' }).eq('id', reg.id);
    const { notifyAdmin } = await import('@/lib/email');
    await notifyAdmin('Lemondott jelentkezés', [`${reg.full_name} · ${reg.email}`, `Jelentkezés: ${reg.id}`]);
  }
  revalidatePath('/fiok');
  redirect('/fiok?ok=lemondva');
}

// ------------------------------------------------------------------ Coaching foglalás
export async function bookCoaching(_: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: 'Bemutató mód: a foglalás a Supabase bekötése után működik.' };
  const me = await currentUser();
  if (!me) return { error: 'A foglaláshoz lépj be.' };
  if (formData.get('consent') !== 'on') return { error: 'Fogadd el az ÁSZF-et és az adatkezelési tájékoztatót.' };

  const slotId = String(formData.get('slot_id') || '');
  const serviceId = String(formData.get('service_id') || '');
  const mode = formData.get('mode') === 'szemelyes' ? 'szemelyes' : 'online';
  const note = String(formData.get('note') || '').trim();
  if (!slotId) return { error: 'Válassz egy időpontot.' };

  const db = createAdminClient();
  const { data: service } = await db.from('coaching_services').select('*').eq('id', serviceId).eq('is_active', true).single();
  if (!service) return { error: 'Ez a szolgáltatás most nem foglalható.' };

  // Az időpont lefoglalása versenyhelyzet nélkül: csak akkor sikerül, ha még szabad.
  const { data: slot } = await db
    .from('coaching_slots')
    .update({ is_booked: true })
    .eq('id', slotId)
    .eq('is_booked', false)
    .gt('starts_at', new Date().toISOString())
    .select('*')
    .maybeSingle();
  if (!slot) return { error: 'Ezt az időpontot közben valaki lefoglalta. Válassz másikat.' };
  if (slot.mode !== 'mindketto' && slot.mode !== mode) {
    await db.from('coaching_slots').update({ is_booked: false }).eq('id', slotId);
    return { error: `Ez az időpont csak ${slot.mode === 'online' ? 'online' : 'személyesen'} foglalható.` };
  }

  const paid = service.price_huf != null && service.price_huf > 0;
  const { data: booking, error } = await db
    .from('bookings')
    .insert({ user_id: me.user.id, slot_id: slotId, service_id: serviceId, mode, note: note || null, status: paid ? 'pending_payment' : 'confirmed' })
    .select('id')
    .single();
  if (error || !booking) {
    await db.from('coaching_slots').update({ is_booked: false }).eq('id', slotId);
    return { error: 'A foglalás nem sikerült, próbáld újra.' };
  }

  if (!paid) {
    await confirmBooking(db, booking.id, false);
    redirect('/fiok?ok=foglalas');
  }
  const url = await startCheckout({
    kind: 'booking',
    refId: booking.id,
    userId: me.user.id,
    email: me.user.email!,
    name: me.profile?.full_name || '',
    amountHuf: service.price_huf,
    description: `${service.title} – ${formatDateTime(slot.starts_at)}`,
    successPath: '/fiok',
    cancelPath: '/fiok',
    holdMinutes: 30
  });
  redirect(url);
}

export async function cancelBooking(formData: FormData) {
  const me = await currentUser();
  if (!me) redirect('/belepes?next=/fiok');
  const db = createAdminClient();
  const { data: booking } = await db
    .from('bookings')
    .select('*, slot:coaching_slots(*)')
    .eq('id', String(formData.get('booking_id')))
    .eq('user_id', me.user.id)
    .single();
  // Legalább 24 órával előtte mondható le online
  if (booking && new Date(booking.slot.starts_at).getTime() - Date.now() > 24 * 3600000) {
    await db.from('bookings').update({ status: 'cancelled' }).eq('id', booking.id);
    await db.from('coaching_slots').update({ is_booked: false }).eq('id', booking.slot_id);
    const { notifyAdmin } = await import('@/lib/email');
    await notifyAdmin('Lemondott coaching időpont', [`${me.profile?.full_name} · ${formatDateTime(booking.slot.starts_at)}`]);
  }
  revalidatePath('/fiok');
  redirect('/fiok?ok=lemondva');
}

// ------------------------------------------------------------------ Több alkalom egyszerre
export async function registerForSessions(_: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: 'Bemutató mód: a jelentkezés a Supabase bekötése után működik.' };
  const me = await currentUser();
  if (!me) return { error: 'A jelentkezéshez lépj be.' };
  if (formData.get('consent') !== 'on') return { error: 'Fogadd el az ÁSZF-et és az adatkezelési tájékoztatót.' };

  const sessionIds = Array.from(new Set(formData.getAll('session_id').map(String))).slice(0, 40);
  if (!sessionIds.length) return { error: 'Nincs kiválasztott alkalom.' };
  const phone = String(formData.get('phone') || '').trim();
  const note = String(formData.get('note') || '').trim();

  const db = createAdminClient();
  const { data: sessions } = await db
    .from('sessions')
    .select('*, program:programs(*)')
    .in('id', sessionIds)
    .eq('is_cancelled', false)
    .gt('starts_at', new Date().toISOString());
  if (!sessions?.length) return { error: 'A kiválasztott alkalmak már nem elérhetők.' };

  // Ellenőrzés alkalmanként: nyitott-e, van-e hely, nem jelentkezett-e már
  const { data: mine } = await db
    .from('registrations')
    .select('session_id')
    .eq('user_id', me.user.id)
    .in('session_id', sessionIds)
    .in('status', ['confirmed', 'pending_payment', 'waitlist']);
  const already = new Set((mine || []).map((r: { session_id: string }) => r.session_id));
  const problems: string[] = [];
  const ok: typeof sessions = [];
  for (const s of sessions) {
    const p = s.program;
    const label = `${p.title} (${formatDateTime(s.starts_at)})`;
    if (!p.is_published || !p.registration_open || p.type === 'online_torna') { problems.push(`${label}: nem lehet rá jelentkezni`); continue; }
    if (already.has(s.id)) { problems.push(`${label}: már jelentkeztél`); continue; }
    const cap = s.capacity ?? p.capacity;
    if (cap != null) {
      const { data: n } = await db.rpc('confirmed_count', { p_program: s.program_id, p_session: s.id });
      if (Number(n) >= cap) { problems.push(`${label}: megtelt`); continue; }
    }
    ok.push(s);
  }
  if (!ok.length) return { error: problems.join(' · ') || 'Egyik alkalomra sem lehet jelentkezni.' };
  if (problems.length && formData.get('confirm_partial') !== '1') {
    return { error: `Néhány alkalom kimarad: ${problems.join(' · ')}. Ha így is folytatod, nyomd meg újra a gombot.`, message: 'partial' };
  }

  const total = ok.reduce((sum, s) => sum + (s.program.price_huf || 0), 0);
  const { data: regs, error } = await db
    .from('registrations')
    .insert(
      ok.map((s) => ({
        user_id: me.user.id,
        program_id: s.program_id,
        session_id: s.id,
        full_name: me.profile?.full_name || me.user.email,
        email: me.user.email,
        phone: phone || me.profile?.phone || null,
        note: note || null,
        status: total > 0 ? 'pending_payment' : 'confirmed'
      }))
    )
    .select('id');
  if (error || !regs) return { error: 'A jelentkezés nem sikerült, próbáld újra.' };
  if (phone && !me.profile?.phone) await db.from('profiles').update({ phone }).eq('id', me.user.id);
  const regIds = regs.map((r: { id: string }) => r.id);

  if (total === 0) {
    await confirmRegistrationGroup(db, null, false, regIds);
    redirect('/fiok?ok=jelentkezes&kosar=urit');
  }

  const url = await startCheckout({
    kind: 'registrations',
    refId: regIds[0],
    registrationIds: regIds,
    userId: me.user.id,
    email: me.user.email!,
    name: me.profile?.full_name || '',
    amountHuf: total,
    description: ok.length === 1 ? `${ok[0].program.title} – ${formatDateTime(ok[0].starts_at)}` : `FittForma jelentkezés: ${ok.length} alkalom`,
    successPath: '/fiok?kosar=urit',
    cancelPath: '/naptar',
    holdMinutes: 30
  });
  redirect(url);
}
