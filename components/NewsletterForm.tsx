'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { subscribeNewsletter, type FormState } from '@/app/actions/public';

export function NewsletterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(subscribeNewsletter, {});
  return (
    <form className="newsletter-form newsletter-form--stacked" action={action}>
      <div className="newsletter-row">
        <input type="email" name="email" className="newsletter-input" placeholder="E-mail címed" aria-label="E-mail címed" required />
        <button type="submit" className="newsletter-submit" disabled={pending}>
          {pending ? '…' : 'Feliratkozom'}
        </button>
      </div>
      <label className="newsletter-consent">
        <input type="checkbox" name="consent" /> Elfogadom az <Link href="/adatvedelem">adatkezelési tájékoztatót</Link>.
      </label>
      {state.error && <p className="form-msg form-msg--error">{state.error}</p>}
      {state.message && <p className="form-msg form-msg--ok">{state.message}</p>}
    </form>
  );
}
