'use client';

import { useActionState, useState } from 'react';
import { deleteAccount } from '@/app/actions/account';
import type { FormState } from '@/app/actions/public';

export function DeleteAccountForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<FormState, FormData>(deleteAccount, {});
  if (!open) {
    return (
      <button type="button" className="ff-btn ff-btn--danger ff-btn--small" onClick={() => setOpen(true)}>
        Fiókom törlése
      </button>
    );
  }
  return (
    <form action={action} className="form-stack notice notice--warn" style={{ marginBottom: 0 }}>
      <p>
        A törlés végleges: a tagságod azonnal megszűnik, a jelentkezéseid és foglalásaid törlődnek. A kifizetett számlák adatait a
        jogszabály szerint név nélkül megőrizzük.
      </p>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="del-confirm">Megerősítéshez írd be: TÖRLÉS</label>
        <input id="del-confirm" name="confirm" className="ff-form-input" autoComplete="off" />
      </div>
      {state.error && <p className="form-msg form-msg--error">{state.error}</p>}
      <div className="actions">
        <button className="ff-btn ff-btn--danger ff-btn--small" disabled={pending}>Végleges törlés</button>
        <button type="button" className="ff-btn ff-btn--outline-dark ff-btn--small" onClick={() => setOpen(false)}>Mégse</button>
      </div>
    </form>
  );
}
