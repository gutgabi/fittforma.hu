'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { sendContactMessage, type FormState } from '@/app/actions/public';

const topics = ['Csoportos edzések', 'Online és LIVE tornák, Videótár', 'Rendezvények és táborok', 'Sportegyesület', 'Egyéb'];

export function ContactForm({ defaultTopic }: { defaultTopic?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendContactMessage, {});
  if (state.ok) return <div className="notice notice--ok">{state.message}</div>;
  return (
    <form action={action} className="form-card form-card--wide form-stack">
      <h2 className="ff-section-title" style={{ fontSize: 32, marginBottom: 0 }}>
        Írj nekünk
      </h2>
      <div className="form-row-2">
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="c-name">Név</label>
          <input id="c-name" name="name" className="ff-form-input" required autoComplete="name" />
        </div>
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="c-email">E-mail</label>
          <input id="c-email" name="email" type="email" className="ff-form-input" required autoComplete="email" />
        </div>
      </div>
      <div className="form-row-2">
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="c-phone">Telefon (nem kötelező)</label>
          <input id="c-phone" name="phone" className="ff-form-input" autoComplete="tel" />
        </div>
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="c-topic">Téma</label>
          <select id="c-topic" name="topic" className="ff-form-select" defaultValue={defaultTopic || ''}>
            <option value="">Válassz…</option>
            {defaultTopic && !topics.includes(defaultTopic) && <option value={defaultTopic}>{defaultTopic}</option>}
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="c-msg">Üzenet</label>
        <textarea id="c-msg" name="message" className="ff-form-textarea" rows={6} required />
      </div>
      <input type="text" name="website" className="hp-field" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="form-check">
        <input type="checkbox" name="consent" required />
        <span>
          Elolvastam és elfogadom az <Link href="/adatvedelem">adatkezelési tájékoztatót</Link>.
        </span>
      </label>
      {state.error && <p className="form-msg form-msg--error">{state.error}</p>}
      <button type="submit" className="ff-btn ff-btn--lime" disabled={pending}>
        {pending ? 'Küldés…' : 'Üzenet küldése'}
      </button>
    </form>
  );
}
