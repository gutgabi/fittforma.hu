import type { Metadata } from 'next';
import { NewPasswordForm } from '@/components/AuthForms';
import { requireUser } from '@/lib/auth';

export const metadata: Metadata = { title: 'Új jelszó', robots: { index: false } };

export default async function NewPasswordPage() {
  await requireUser('/jelszo/uj');
  return (
    <div className="page-plain">
      <div className="ff-container">
        <div className="form-card" style={{ margin: '0 auto' }}>
          <h1 className="ff-section-title" style={{ fontSize: 40 }}>Új jelszó</h1>
          <NewPasswordForm />
        </div>
      </div>
    </div>
  );
}
