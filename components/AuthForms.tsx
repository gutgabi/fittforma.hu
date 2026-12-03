'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { requestPasswordReset, signIn, signUp, updatePassword } from '@/app/actions/auth';
import { demoSignIn, memberSignUp } from '@/app/actions/demoAuth';
import type { FormState } from '@/app/actions/public';

function Msg({ state }: { state: FormState }) {
  if (state.error) return <p className="form-msg form-msg--error" role="alert">{state.error}</p>;
  if (state.message) return <div className="notice notice--ok">{state.message}</div>;
  return null;
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="next" value={next} />
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="l-email">E-mail</label>
        <input id="l-email" name="email" type="email" className="ff-form-input" required autoComplete="email" />
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="l-pass">Jelszó</label>
        <input id="l-pass" name="password" type="password" className="ff-form-input" required autoComplete="current-password" />
      </div>
      <Msg state={state} />
      <button className="ff-btn ff-btn--lime ff-btn--block" disabled={pending}>
        {pending ? 'Belépés…' : 'Belépés'}
      </button>
      <p className="session-meta">
        <Link href="/jelszo">Elfelejtetted a jelszavad?</Link> · <Link href={`/regisztracio?next=${encodeURIComponent(next)}`}>Új fiók létrehozása</Link>
      </p>
    </form>
  );
}

/** Videótár-belépés e-mail címmel és jelszóval. */
export function VideoLoginForm({ next, onSignup }: { next: string; onSignup?: () => void }) {
  const [state, action, pending] = useActionState<FormState, FormData>(demoSignIn, {});
  const [username, setUsername] = useState('');
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="next" value={next} />
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="v-user">E-mail cím</label>
        <input id="v-user" name="username" className="ff-form-input" required autoComplete="username" autoCapitalize="none" inputMode="email" value={username} onChange={(e) => setUsername(e.target.value)} />
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="v-pass">Jelszó</label>
        <input id="v-pass" name="password" type="password" className="ff-form-input" required autoComplete="current-password" />
      </div>
      <Msg state={state} />
      <button className="ff-btn ff-btn--lime ff-btn--block" disabled={pending}>
        {pending ? 'Belépés…' : 'Belépés a Videótárba'}
      </button>
      <p className="session-meta">
        Még nincs fiókod?{' '}
        {onSignup ? (
          <button type="button" className="auth-link" onClick={onSignup}>Regisztrálj itt</button>
        ) : (
          <Link href="/regisztracio">Regisztrálj itt</Link>
        )}
      </p>
    </form>
  );
}

/** Regisztráció: a fiók Videótár-hozzáférés nélkül jön létre, a hozzáférést az admin adja meg. */
export function MemberSignupForm({ onLogin }: { onLogin?: () => void } = {}) {
  const [state, action, pending] = useActionState<FormState, FormData>(memberSignUp, {});
  return (
    <form action={action} className="form-stack">
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="m-name">Teljes név</label>
        <input id="m-name" name="full_name" className="ff-form-input" required autoComplete="name" />
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="m-email">E-mail cím</label>
        <input id="m-email" name="email" type="email" className="ff-form-input" required autoComplete="email" />
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="m-phone">Telefonszám (nem kötelező)</label>
        <input id="m-phone" name="phone" type="tel" className="ff-form-input" autoComplete="tel" />
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="m-pass">Jelszó (legalább 8 karakter)</label>
        <input id="m-pass" name="password" type="password" className="ff-form-input" required minLength={8} autoComplete="new-password" />
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="m-pass2">Jelszó még egyszer</label>
        <input id="m-pass2" name="password2" type="password" className="ff-form-input" required minLength={8} autoComplete="new-password" />
      </div>
      <label className="ff-check">
        <input type="checkbox" name="accept" required /> Elfogadom az <Link href="/adatvedelem" target="_blank">adatkezelési tájékoztatót</Link>.
      </label>
      <Msg state={state} />
      <button className="ff-btn ff-btn--lime ff-btn--block" disabled={pending}>
        {pending ? 'Regisztráció…' : 'Regisztrálok'}
      </button>
      <p className="session-meta">
        Van már fiókod?{' '}
        {onLogin ? (
          <button type="button" className="auth-link" onClick={onLogin}>Belépés</button>
        ) : (
          <Link href="/belepes">Belépés</Link>
        )}
      </p>
    </form>
  );
}

export function SignupForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signUp, {});
  if (state.ok) return <Msg state={state} />;
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="next" value={next} />
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="r-name">Teljes név</label>
        <input id="r-name" name="full_name" className="ff-form-input" required autoComplete="name" />
      </div>
      <div className="form-row-2">
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="r-email">E-mail</label>
          <input id="r-email" name="email" type="email" className="ff-form-input" required autoComplete="email" />
        </div>
        <div className="ff-form-group">
          <label className="ff-form-label" htmlFor="r-phone">Telefon</label>
          <input id="r-phone" name="phone" className="ff-form-input" autoComplete="tel" />
        </div>
      </div>
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="r-pass">Jelszó (legalább 8 karakter)</label>
        <input id="r-pass" name="password" type="password" className="ff-form-input" required minLength={8} autoComplete="new-password" />
      </div>
      <label className="form-check">
        <input type="checkbox" name="terms" required />
        <span>
          Elfogadom az <Link href="/aszf">ÁSZF</Link>-et és az <Link href="/adatvedelem">adatkezelési tájékoztatót</Link>.
        </span>
      </label>
      <label className="form-check">
        <input type="checkbox" name="newsletter" />
        <span>Kérek hírlevelet az új programokról (nem kötelező).</span>
      </label>
      <Msg state={state} />
      <button className="ff-btn ff-btn--lime ff-btn--block" disabled={pending}>
        {pending ? 'Fiók létrehozása…' : 'Regisztrálok'}
      </button>
      <p className="session-meta">
        Van már fiókod? <Link href={`/belepes?next=${encodeURIComponent(next)}`}>Belépés</Link>
      </p>
    </form>
  );
}

export function ResetRequestForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, {});
  if (state.ok) return <Msg state={state} />;
  return (
    <form action={action} className="form-stack">
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="p-email">E-mail</label>
        <input id="p-email" name="email" type="email" className="ff-form-input" required autoComplete="email" />
      </div>
      <Msg state={state} />
      <button className="ff-btn ff-btn--lime ff-btn--block" disabled={pending}>
        Link küldése
      </button>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, {});
  if (state.ok)
    return (
      <div>
        <Msg state={state} />
        <Link href="/fiok" className="ff-btn ff-btn--lime">Tovább a fiókomba</Link>
      </div>
    );
  return (
    <form action={action} className="form-stack">
      <div className="ff-form-group">
        <label className="ff-form-label" htmlFor="n-pass">Új jelszó</label>
        <input id="n-pass" name="password" type="password" className="ff-form-input" required minLength={8} autoComplete="new-password" />
      </div>
      <Msg state={state} />
      <button className="ff-btn ff-btn--lime ff-btn--block" disabled={pending}>
        Mentés
      </button>
    </form>
  );
}

/** Belépés és regisztráció egy helyen, fülekkel (Videótár). */
export function VideoAuthTabs({ next, initial = 'login' }: { next: string; initial?: 'login' | 'signup' }) {
  const [tab, setTab] = useState<'login' | 'signup'>(initial);
  return (
    <div>
      <div className="auth-tabs" role="tablist" aria-label="Belépés vagy regisztráció">
        <button type="button" role="tab" aria-selected={tab === 'login'} className={tab === 'login' ? 'is-active' : ''} onClick={() => setTab('login')}>
          Belépés
        </button>
        <button type="button" role="tab" aria-selected={tab === 'signup'} className={tab === 'signup' ? 'is-active' : ''} onClick={() => setTab('signup')}>
          Regisztráció
        </button>
      </div>
      {tab === 'login' ? (
        <>
          <p className="session-meta" style={{ marginBottom: 18 }}>Lépj be a FittForma Videótárba, és tornázz bárhol, bármikor.</p>
          <VideoLoginForm next={next} onSignup={() => setTab('signup')} />
        </>
      ) : (
        <>
          <p className="session-meta" style={{ marginBottom: 18 }}>
            Regisztrálj, és a tagsági díj rendezése után engedélyezzük a hozzáférésedet: ettől kezdve a teljes Videótár
            elérhető lesz számodra.
          </p>
          <MemberSignupForm onLogin={() => setTab('login')} />
        </>
      )}
    </div>
  );
}
