'use server';

import { isSupabaseConfigured } from '@/lib/config';
import { createAdminClient } from '@/lib/supabase/admin';
import { randomUUID } from 'crypto';
import { sendContactEmails } from '@/lib/email';
import { isDatabaseConfigured, query } from '@/lib/db';

export interface FormState {
  ok?: boolean;
  error?: string;
  message?: string;
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribeNewsletter(_: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const consent = formData.get('consent') === 'on';
  if (!emailRe.test(email)) return { error: 'Adj meg egy érvényes e-mail címet.' };
  if (!consent) return { error: 'A feliratkozáshoz el kell fogadnod az adatkezelési tájékoztatót.' };
  if (!isSupabaseConfigured) return { ok: true, message: 'Bemutató mód: a feliratkozás nincs elmentve.' };
  const db = createAdminClient();
  await db
    .from('newsletter_subscribers')
    .upsert({ email, consent_text: 'Feliratkozás a weboldal láblécében, az adatkezelési tájékoztató elfogadásával.' });
  return { ok: true, message: 'Köszönjük, feliratkoztál a hírlevélre!' };
}

export async function sendContactMessage(_: FormState, formData: FormData): Promise<FormState> {
  const name = String(formData.get('name') || '').trim();
  const email = String(formData.get('email') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const topic = String(formData.get('topic') || '').trim();
  const message = String(formData.get('message') || '').trim();
  const consent = formData.get('consent') === 'on';
  if (formData.get('website')) return { ok: true, message: 'Köszönjük!' }; // spam-csapda
  if (!name || !emailRe.test(email) || message.length < 5) {
    return { error: 'Kérlek, add meg a neved, egy érvényes e-mail címet és az üzenetedet.' };
  }
  if (!consent) return { error: 'Az üzenetküldéshez el kell fogadnod az adatkezelési tájékoztatót.' };
  if (name.length > 120 || email.length > 200 || phone.length > 40 || topic.length > 120 || message.length > 5000) {
    return { error: 'Az üzenet túl hosszú. Kérlek, rövidítsd le.' };
  }
  // Az üzenetet elmentjük (hogy akkor se vesszen el, ha az e-mail küldése nem sikerül), majd kimegy a két e-mail.
  try {
    if (isSupabaseConfigured) {
      const db = createAdminClient();
      await db.from('contact_messages').insert({ name, email, phone: phone || null, topic: topic || null, message });
    } else if (isDatabaseConfigured()) {
      await query('insert into ff_messages (id, name, email, phone, topic, message) values ($1, $2, $3, $4, $5, $6)', [
        randomUUID(),
        name,
        email,
        phone || null,
        topic || null,
        message
      ]);
    }
  } catch (e) {
    console.error('[kapcsolat] mentési hiba:', e);
  }
  try {
    await sendContactEmails({ name, email, phone, topic, message });
  } catch (e) {
    console.error('[kapcsolat] e-mail hiba:', e);
    return { error: 'Az üzenetet most nem sikerült elküldeni. Kérlek, próbáld újra, vagy írj közvetlenül e-mailben.' };
  }
  return { ok: true, message: 'Köszönöm, hogy kitöltötted az űrlapot! Hamarosan felveszem veled a kapcsolatot. A visszaigazolást elküldtük az e-mail címedre.' };
}
