import type { Metadata } from 'next';
import { ResetRequestForm } from '@/components/AuthForms';

export const metadata: Metadata = { title: 'Elfelejtett jelszó', robots: { index: false } };

export default function ResetPage() {
  return (
    <div className="page-plain">
      <div className="ff-container">
        <div className="form-card" style={{ margin: '0 auto' }}>
          <h1 className="ff-section-title" style={{ fontSize: 40 }}>Elfelejtett jelszó</h1>
          <p className="session-meta" style={{ marginBottom: 18 }}>Add meg az e-mail címed, és küldünk egy linket az új jelszóhoz.</p>
          <ResetRequestForm />
        </div>
      </div>
    </div>
  );
}
