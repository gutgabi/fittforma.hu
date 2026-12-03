'use server';

import { redirect } from 'next/navigation';
import { checkAdminCredentials, clearAdminSession, setAdminSession } from '@/lib/adminAuth';
import type { FormState } from '@/app/actions/public';

export async function adminSignIn(_: FormState, formData: FormData): Promise<FormState> {
  const user = String(formData.get('username') || '');
  const password = String(formData.get('password') || '');
  if (!checkAdminCredentials(user, password)) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: 'Hibás felhasználónév vagy jelszó.' };
  }
  await setAdminSession();
  redirect('/admin');
}

export async function adminSignOut() {
  await clearAdminSession();
  redirect('/admin-belepes');
}
