'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { registerForSessions } from '@/app/actions/checkout';
import type { FormState } from '@/app/actions/public';
import { formatHuf } from '@/lib/format';

interface Row {
  id: string;
  title: string;
  when: string;
  location: string;
  priceHuf: number;
}

const STORAGE_KEY = 'ff_kosar';

export function CartForm({ rows, phone }: { rows: Row[]; phone?: string | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(registerForSessions, {});
  const [removed, setRemoved] = useState<string[]>([]);
  const active = rows.filter((r) => !removed.includes(r.id));
  const total = active.reduce((s, r) => s + r.priceHuf, 0);

  const remove = (id: string) => {
    setRemoved((x) => [...x, id]);
    try {
      const cart = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}');
      delete cart[id];
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      /* nincs teendő */
    }
  };

  if (!active.length) {
    return (
      <p className="empty">
        Nincs kiválasztott alkalom. <Link href="/naptar">Vissza az eseménynaptárhoz</Link>
      </p>
    );
  }

  return (
    <form action={action} className="form-stack">
      <ul className="cart-list">
        {active.map((r) => (
          <li key={r.id} className="cart-row">
            <input type="hidden" name="session_id" value={r.id} />
            <div>
              <strong>{r.title}</strong>
              <p className="session-meta">
                {r.when}
                {r.location && ` · ${r.location}`}
              </p>
            </div>
            <span className="price-tag">{r.priceHuf ? formatHuf(r.priceHuf) : 'díjmentes'}</span>
            <button type="button" className="cart-remove" onClick={() => remove(r.id)} aria-label={`${r.title} eltávolítása`}>
              &times;
            </button>
          </li>
        ))}
      </ul>
      <div className="cart-total">
        <span>Összesen ({active.length} alkalom)</span>
        <strong>{formatHuf(total)}</strong>
      </div>
      <div className="form-row-2">
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="k-phone">Telefonszám</label>
          <input id="k-phone" name="phone" className="ff-form-input" defaultValue={phone || ''} autoComplete="tel" />
        </div>
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="k-note">Megjegyzés (nem kötelező)</label>
          <input id="k-note" name="note" className="ff-form-input" />
        </div>
      </div>
      <label className="form-check">
        <input type="checkbox" name="consent" required />
        <span>
          Elfogadom az <Link href="/aszf">ÁSZF</Link>-et és az <Link href="/adatvedelem">adatkezelési tájékoztatót</Link>.
        </span>
      </label>
      {state.message === 'partial' && <input type="hidden" name="confirm_partial" value="1" />}
      {state.error && <p className="form-msg form-msg--error" role="alert">{state.error}</p>}
      <button className="ff-btn ff-btn--lime ff-btn--block" disabled={pending}>
        {pending ? 'Feldolgozás…' : total > 0 ? `Fizetés: ${formatHuf(total)}` : 'Jelentkezés elküldése'}
      </button>
      <p className="session-meta">
        A helyeket a sikeres fizetés után foglaljuk le véglegesen. Egy fizetéssel jelentkezel az összes kiválasztott alkalomra,
        és egy összesítő visszaigazolást kapsz e-mailben.
      </p>
    </form>
  );
}
