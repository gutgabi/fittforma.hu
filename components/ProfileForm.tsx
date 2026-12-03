'use client';

import { useActionState } from 'react';
import { updateProfile } from '@/app/actions/account';
import type { FormState } from '@/app/actions/public';
import type { Profile } from '@/lib/types';

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="form-stack">
      <div className="form-row-2">
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="pf-name">Név</label>
          <input id="pf-name" name="full_name" className="ff-form-input" defaultValue={profile.full_name || ''} required />
        </div>
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="pf-phone">Telefon</label>
          <input id="pf-phone" name="phone" className="ff-form-input" defaultValue={profile.phone || ''} />
        </div>
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="pf-fb">Facebook-név (a zárt LIVE csoporthoz)</label>
        <input id="pf-fb" name="fb_name" className="ff-form-input" defaultValue={profile.fb_name || ''} />
      </div>
      <label className="form-check">
        <input type="checkbox" name="newsletter" defaultChecked={profile.newsletter} />
        <span>Kérek hírlevelet az új programokról.</span>
      </label>
      {state.error && <p className="form-msg form-msg--error">{state.error}</p>}
      {state.message && <p className="form-msg form-msg--ok">{state.message}</p>}
      <div>
        <button className="ff-btn ff-btn--lime" disabled={pending}>Mentés</button>
      </div>
    </form>
  );
}
