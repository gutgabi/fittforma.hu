import type { Metadata } from 'next';
import { SignupForm, VideoAuthTabs } from '@/components/AuthForms';
import { isSupabaseConfigured } from '@/lib/config';
import { DemoNotice } from '@/components/DemoNotice';

export const metadata: Metadata = { title: 'Regisztráció', robots: { index: false } };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = '/fiok' } = await searchParams;
  return (
    <div className="page-plain">
      <div className="ff-container">
        <div className="form-card" style={{ margin: '0 auto' }}>
          <h1 className="ff-section-title" style={{ fontSize: 40 }}>{isSupabaseConfigured ? 'Regisztráció' : 'FittForma Videótár'}</h1>
          {isSupabaseConfigured ? (
            <>
              <p className="session-meta" style={{ marginBottom: 18 }}>Egy fiókkal jelentkezhetsz tornákra, programokra, coachingra és a Videótárba.</p>
              <DemoNotice />
              <SignupForm next={next} />
            </>
          ) : (
            <VideoAuthTabs next="/videotar/edzesek" initial="signup" />
          )}
        </div>
      </div>
    </div>
  );
}
