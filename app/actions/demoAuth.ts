'use server';

import { redirect } from 'next/navigation';
import { clearDemoSession, setDemoSession } from '@/lib/demoAuth';
import { createMember, findMemberByEmail, updateMember, verifyPassword } from '@/lib/members';
import { sendRegistrationEmails } from '@/lib/email';
import { site } from '@/lib/config';
import type { FormState } from '@/app/actions/public';

function safeNext(v: FormDataEntryValue | null) {
  const s = typeof v === 'string' ? v : '';
  return s.startsWith('/') && !s.startsWith('//') ? s : '/videotar/edzesek';
}

const pause = () => new Promise((r) => setTimeout(r, 400));

/** Belépés e-mail címmel és jelszóval. */
export async function demoSignIn(_: FormState, formData: FormData): Promise<FormState> {
  const login = String(formData.get('username') || '').trim();
  const password = String(formData.get('password') || '');
  if (!login || !password) return { error: 'Add meg az e-mail címed és a jelszavad.' };

  let member;
  try {
    member = await findMemberByEmail(login);
  } catch (e) {
    console.error('[belépés] adatbázis hiba:', e);
    return { error: 'A belépés most nem sikerült. Kérjük, próbáld újra pár perc múlva.' };
  }
  if (member && verifyPassword(password, member.passwordHash)) {
    if (member.blocked) {
      await pause();
      return { error: `Ez a fiók le van tiltva. Kérdés esetén írj nekünk: ${site.email}` };
    }
    await updateMember(member.id, { lastLoginAt: new Date().toISOString() }).catch(() => null);
    await setDemoSession(member.id);
    redirect(safeNext(formData.get('next')));
  }

  await pause();
  return { error: 'Hibás e-mail cím vagy jelszó.' };
}

/** Regisztráció. A fiók Videótár-hozzáférés nélkül jön létre; a hozzáférést az admin adja meg. */
export async function memberSignUp(_: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get('full_name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const password = String(formData.get('password') || '');
  const password2 = String(formData.get('password2') || '');
  if (!name) return { error: 'Add meg a neved.' };
  if (name.length > 120) return { error: 'A név túl hosszú.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return { error: 'Adj meg egy érvényes e-mail címet.' };
  if (password.length < 8) return { error: 'A jelszó legalább 8 karakter legyen.' };
  if (password !== password2) return { error: 'A két jelszó nem egyezik.' };
  if (formData.get('accept') !== 'on') return { error: 'A regisztrációhoz fogadd el az adatkezelési tájékoztatót.' };
  let member;
  try {
    member = await createMember({ name, email, phone: phone.slice(0, 40), password });
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg.startsWith('Ezzel az e-mail')) return { error: msg };
    console.error('[regisztráció] hiba:', e);
    return { error: 'A regisztráció most nem sikerült. Kérjük, próbáld újra pár perc múlva.' };
  }
  // Köszöntő levél a felhasználónak + belső értesítés (RESEND_API_KEY nélkül csak naplózza).
  // A levelek hibája nem akadályozza a regisztrációt.
  await sendRegistrationEmails(member).catch((e) => console.error('[regisztráció] e-mail hiba:', e));
  const id = member.id;
  await setDemoSession(id);
  redirect('/videotar/edzesek');
}

export async function demoSignOut() {
  await clearDemoSession();
  redirect('/videotar');
}
