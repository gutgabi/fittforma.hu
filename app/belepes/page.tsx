import type { Metadata } from 'next';
import { LoginForm, VideoAuthTabs } from '@/components/AuthForms';
import { isSupabaseConfigured } from '@/lib/config';

export const metadata: Metadata = { title: 'Belépés', robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; hiba?: string; regisztracio?: string }> }) {
  const { next, hiba, regisztracio } = await searchParams;
  return (
    <div className="page-plain">
      <div className="ff-container">
        <div className="form-card" style={{ margin: '0 auto' }}>
          <h1 className="ff-section-title" style={{ fontSize: 40 }}>{isSupabaseConfigured ? 'Belépés' : 'FittForma Videótár'}</h1>
          {isSupabaseConfigured ? (
            <>
              <p className="session-meta" style={{ marginBottom: 18 }}>Videótár, jelentkezéseid, foglalásaid és tagságod egy helyen.</p>
              {hiba === 'link' && <div className="notice notice--warn">A link lejárt vagy már felhasználták. Kérj újat.</div>}
              <LoginForm next={next || '/fiok'} />
            </>
          ) : (
            <VideoAuthTabs next={next || '/videotar/edzesek'} initial={regisztracio ? 'signup' : 'login'} />
          )}
        </div>
      </div>
    </div>
  );
}
