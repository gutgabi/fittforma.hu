'use client';

import Link from 'next/link';
import { useActionState, useMemo, useState } from 'react';
import { bookCoaching } from '@/app/actions/checkout';
import type { FormState } from '@/app/actions/public';

interface SlotOption {
  id: string;
  day: string;
  time: string;
  mode: 'online' | 'szemelyes' | 'mindketto';
}

export function BookingForm({
  serviceId,
  slots,
  online,
  inPerson,
  paid
}: {
  serviceId: string;
  slots: SlotOption[];
  online: boolean;
  inPerson: boolean;
  paid: boolean;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(bookCoaching, {});
  const [mode, setMode] = useState<'online' | 'szemelyes'>(online ? 'online' : 'szemelyes');
  const visible = useMemo(() => slots.filter((s) => s.mode === 'mindketto' || s.mode === mode), [slots, mode]);
  const days = useMemo(() => Array.from(new Set(visible.map((s) => s.day))), [visible]);

  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="service_id" value={serviceId} />
      {online && inPerson && (
        <fieldset className="ff-form-group" style={{ border: 0 }}>
          <legend className="ff-form-label">Forma</legend>
          <div className="filter-bar">
            {(['online', 'szemelyes'] as const).map((m) => (
              <label key={m} className={`filter-chip${mode === m ? ' is-active' : ''}`}>
                <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => setMode(m)} style={{ position: 'absolute', opacity: 0 }} />
                {m === 'online' ? 'Online' : 'Személyesen'}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {!(online && inPerson) && <input type="hidden" name="mode" value={mode} />}
      {days.length === 0 && <p className="empty">Jelenleg nincs szabad időpont ebben a formában. Nézz vissza később, vagy írj nekünk.</p>}
      {days.map((day) => (
        <div key={day}>
          <p className="session-day">{day}</p>
          <div className="slot-grid">
            {visible
              .filter((s) => s.day === day)
              .map((s) => (
                <label key={s.id} className="slot-option">
                  <input type="radio" name="slot_id" value={s.id} required />
                  <span>{s.time}</span>
                </label>
              ))}
          </div>
        </div>
      ))}
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="b-note">Miben segíthetek? (nem kötelező)</label>
        <textarea id="b-note" name="note" className="ff-form-textarea" rows={3} />
      </div>
      <label className="form-check">
        <input type="checkbox" name="consent" required />
        <span>
          Elfogadom az <Link href="/aszf">ÁSZF</Link>-et és az <Link href="/adatvedelem">adatkezelési tájékoztatót</Link>.
        </span>
      </label>
      {state.error && <p className="form-msg form-msg--error" role="alert">{state.error}</p>}
      <button className="ff-btn ff-btn--turquoise ff-btn--block" disabled={pending || days.length === 0}>
        {pending ? 'Feldolgozás…' : paid ? 'Tovább a fizetéshez' : 'Időpont lefoglalása'}
      </button>
    </form>
  );
}
