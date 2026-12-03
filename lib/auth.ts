import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/config';
import type { Profile } from '@/lib/types';

export async function getSessionUser() {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  return user;
}

export async function getProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
  return (data as Profile) || null;
}

/** Bejelentkezést igénylő oldalak: ha nincs belépve, a belépési oldalra irányít vissza. */
export async function requireUser(next: string) {
  if (!isSupabaseConfigured) redirect(`/belepes?demo=1&next=${encodeURIComponent(next)}`);
  const user = await getSessionUser();
  if (!user) redirect(`/belepes?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  await requireUser('/admin');
  const profile = await getProfile();
  if (!profile || profile.role !== 'admin') redirect('/fiok?hiba=admin');
  return profile;
}

export async function hasActiveSubscription(): Promise<boolean> {
  const supabase = await createClient();
  if (!supabase) return false;
  const { data } = await supabase.rpc('has_active_subscription');
  return Boolean(data);
}
