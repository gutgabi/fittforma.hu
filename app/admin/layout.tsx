import type { Metadata } from 'next';
import { requireAdminSession } from '@/lib/adminAuth';
import { adminSignOut } from '@/app/admin-belepes/actions';
import { AdminTabs } from './AdminTabs';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminSession();
  return (
    <div className="page-plain fadm-page">
      <div className="ff-container">
        <div className="fadm-topbar">
          <span className="ff-section-eyebrow">FittForma · admin felület</span>
          <form action={adminSignOut}>
            <button type="submit" className="link-arrow fadm-signout">Kilépés &rarr;</button>
          </form>
        </div>
        <AdminTabs />
      </div>
      {children}
    </div>
  );
}
