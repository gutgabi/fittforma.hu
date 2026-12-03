'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { registerForProgram } from '@/app/actions/checkout';
import type { FormState } from '@/app/actions/public';

interface Option {
  id: string;
  label: string;
  full: boolean;
}

export function RegistrationForm({
  programId,
  sessions,
  selectedSession,
  phone,
  paid,
  accent
}: {
  programId: string;
  sessions: Option[];
  selectedSession?: string;
  phone?: string | null;
  paid: boolean;
  accent: 'lime' | 'turquoise';
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(registerForProgram, {});
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="program_id" value={programId} />
      {sessions.length > 0 && (
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="j-session">Időpont</label>
          <select id="j-session" name="session_id" className="ff-form-select" defaultValue={selectedSession} required>
            {sessions.map((s) => (
              <option key={s.id} value={s.id} disabled={s.full}>
                {s.label}
                {s.full ? ' – megtelt' : ''}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="j-phone">Telefonszám</label>
        <input id="j-phone" name="phone" className="ff-form-input" defaultValue={phone || ''} autoComplete="tel" />
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="j-note">Megjegyzés (nem kötelező)</label>
        <textarea id="j-note" name="note" className="ff-form-textarea" rows={3} />
      </div>
      <label className="form-check">
        <input type="checkbox" name="consent" required />
        <span>
          Elfogadom az <Link href="/aszf">ÁSZF</Link>-et és az <Link href="/adatvedelem">adatkezelési tájékoztatót</Link>.
        </span>
      </label>
      {state.error && <p className="form-msg form-msg--error" role="alert">{state.error}</p>}
      <button className={`ff-btn ff-btn--${accent} ff-btn--block`} disabled={pending}>
        {pending ? 'Feldolgozás…' : paid ? 'Tovább a fizetéshez' : 'Jelentkezés elküldése'}
      </button>
    </form>
  );
}
