'use client';

import { useActionState } from 'react';
import { adminSignIn } from './actions';
import type { FormState } from '@/app/actions/public';

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(adminSignIn, {});
  return (
    <form action={action} className="form-stack">
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="a-user">Felhasználónév</label>
        <input id="a-user" name="username" className="ff-form-input" required autoComplete="username" autoCapitalize="none" />
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="a-pass">Jelszó</label>
        <input id="a-pass" name="password" type="password" className="ff-form-input" required autoComplete="current-password" />
      </div>
      {state.error && <p className="form-msg form-msg--error" role="alert">{state.error}</p>}
      <button className="ff-btn ff-btn--lime ff-btn--block" disabled={pending}>
        {pending ? 'Belépés…' : 'Belépés az admin felületre'}
      </button>
    </form>
  );
}
