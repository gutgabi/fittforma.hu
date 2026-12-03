'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { FormState } from '@/app/actions/public';

export async function updateProfile(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  if (!supabase) return { error: 'Bemutató mód.' };
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Lépj be újra.' };
  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: String(formData.get('full_name') || '').trim(),
      phone: String(formData.get('phone') || '').trim() || null,
      fb_name: String(formData.get('fb_name') || '').trim() || null,
      newsletter: formData.get('newsletter') === 'on'
    })
    .eq('id', user.id);
  if (error) return { error: 'A mentés nem sikerült.' };
  revalidatePath('/fiok');
  return { ok: true, message: 'Elmentettük.' };
}

export async function toggleFavorite(videoId: string): Promise<boolean> {
  const supabase = await createClient();
  if (!supabase) return false;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: existing } = await supabase.from('favorites').select('video_id').eq('video_id', videoId).maybeSingle();
  if (existing) {
    await supabase.from('favorites').delete().eq('video_id', videoId).eq('user_id', user.id);
    revalidatePath('/videotar', 'layout');
    return false;
  }
  await supabase.from('favorites').insert({ user_id: user.id, video_id: videoId });
  revalidatePath('/videotar', 'layout');
  return true;
}

/**
 * Fiók végleges törlése (GDPR). Az aktív Stripe-előfizetést azonnal lemondjuk, a felhasználót
 * és a hozzá tartozó adatokat töröljük; a fizetések a számviteli kötelezettség miatt név nélkül megmaradnak.
 */
export async function deleteAccount(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  if (!supabase) return { error: 'Bemutató mód.' };
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Lépj be újra.' };
  if (String(formData.get('confirm') || '').trim().toUpperCase() !== 'TÖRLÉS') {
    return { error: 'A megerősítéshez írd be: TÖRLÉS' };
  }
  const { createAdminClient } = await import('@/lib/supabase/admin');
  const db = createAdminClient();
  const { data: subs } = await db.from('subscriptions').select('provider, provider_ref, status').eq('user_id', user.id);
  for (const s of subs || []) {
    if (s.provider === 'stripe' && s.provider_ref && ['active', 'past_due'].includes(s.status)) {
      const { getStripe } = await import('@/lib/stripe');
      await getStripe().subscriptions.cancel(s.provider_ref);
    }
  }
  const { notifyAdmin } = await import('@/lib/email');
  await notifyAdmin('Fiók törölve', [`${user.email} törölte a fiókját.`]);
  await supabase.auth.signOut();
  await db.auth.admin.deleteUser(user.id);
  redirect('/?fiok=torolve');
}
