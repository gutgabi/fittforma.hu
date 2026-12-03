'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { site } from '@/lib/config';
import type { FormState } from '@/app/actions/public';

function safeNext(value: FormDataEntryValue | null): string {
  const v = String(value || '');
  return v.startsWith('/') && !v.startsWith('//') ? v : '/fiok';
}

const notConfigured: FormState = { error: 'Bemutató mód: a belépés a Supabase bekötése után működik.' };

export async function signIn(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  if (!supabase) return notConfigured;
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get('email') || '').trim(),
    password: String(formData.get('password') || '')
  });
  if (error) return { error: 'Hibás e-mail cím vagy jelszó, vagy még nem erősítetted meg a regisztrációt.' };
  redirect(safeNext(formData.get('next')));
}

export async function signUp(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  if (!supabase) return notConfigured;
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const fullName = String(formData.get('full_name') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  if (!fullName) return { error: 'Add meg a neved.' };
  if (password.length < 8) return { error: 'A jelszó legalább 8 karakter legyen.' };
  if (formData.get('terms') !== 'on') return { error: 'A regisztrációhoz el kell fogadnod az ÁSZF-et és az adatkezelési tájékoztatót.' };
  const next = safeNext(formData.get('next'));
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, phone, newsletter: formData.get('newsletter') === 'on' },
      emailRedirectTo: `${site.url}/auth/callback?next=${encodeURIComponent(next)}`
    }
  });
  if (error) return { error: error.message.includes('registered') ? 'Ezzel az e-mail címmel már van fiók.' : 'A regisztráció nem sikerült. Próbáld újra.' };
  if (data.session) redirect(next);
  return { ok: true, message: 'Küldtünk egy megerősítő e-mailt. A benne lévő linkre kattintva aktiválhatod a fiókodat.' };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase?.auth.signOut();
  redirect('/');
}

export async function requestPasswordReset(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  if (!supabase) return notConfigured;
  await supabase.auth.resetPasswordForEmail(String(formData.get('email') || '').trim(), {
    redirectTo: `${site.url}/auth/callback?next=/jelszo/uj`
  });
  // Biztonsági okból akkor is ugyanezt mondjuk, ha nincs ilyen fiók.
  return { ok: true, message: 'Ha van fiók ezzel a címmel, küldtünk egy linket az új jelszó beállításához.' };
}

export async function updatePassword(_: FormState, formData: FormData): Promise<FormState> {
  const supabase = await createClient();
  if (!supabase) return notConfigured;
  const password = String(formData.get('password') || '');
  if (password.length < 8) return { error: 'A jelszó legalább 8 karakter legyen.' };
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: 'A jelszó módosítása nem sikerült. Kérj új linket.' };
  return { ok: true, message: 'Az új jelszavad elmentettük.' };
}
