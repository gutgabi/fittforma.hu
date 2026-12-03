import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { isAdminLoggedIn, isAdminLoginConfigured } from '@/lib/adminAuth';
import { AdminLoginForm } from './AdminLoginForm';

export const metadata: Metadata = { title: 'Admin belépés', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  if (await isAdminLoggedIn()) redirect('/admin');
  return (
    <div className="page-plain">
      <div className="ff-container">
        <div className="form-card" style={{ margin: '0 auto' }}>
          <span className="ff-section-eyebrow">FittForma</span>
          <h1 className="ff-section-title" style={{ fontSize: 40 }}>Admin felület</h1>
          {isAdminLoginConfigured() ? (
            <>
              <p className="session-meta" style={{ marginBottom: 18 }}>Regisztrált felhasználók és Videótár-hozzáférések kezelése.</p>
              <AdminLoginForm />
            </>
          ) : (
            <div className="notice notice--warn">
              Az admin belépés még nincs beállítva. A Railway felületén a weboldal szolgáltatás <strong>Variables</strong> fülén add
              hozzá az <code>ADMIN_PASSWORD</code> változót (ez lesz a jelszó). A felhasználónév alapértelmezés szerint{' '}
              <code>gabi</code> (az <code>ADMIN_USER</code> változóval módosítható).
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
