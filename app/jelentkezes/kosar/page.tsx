import type { Metadata } from 'next';
import Link from 'next/link';
import { CartForm } from '@/components/CartForm';
import { DemoNotice } from '@/components/DemoNotice';
import { getSessionsByIds } from '@/lib/data';
import { getProfile } from '@/lib/auth';
import { formatDateTime } from '@/lib/format';
import { isSupabaseConfigured } from '@/lib/config';

export const metadata: Metadata = { title: 'Jelentkezés', robots: { index: false } };

export default async function CartPage({ searchParams }: { searchParams: Promise<{ alkalmak?: string }> }) {
  const { alkalmak = '' } = await searchParams;
  const ids = alkalmak.split(',').filter(Boolean);
  const [sessions, profile] = await Promise.all([getSessionsByIds(ids), getProfile()]);
  const rows = sessions
    .filter((s) => s.program && s.program.type !== 'online_torna')
    .map((s) => ({
      id: s.id,
      title: s.program!.title,
      when: formatDateTime(s.starts_at),
      location: s.location || s.program!.location || '',
      priceHuf: s.program!.price_huf || 0
    }));
  const missing = ids.length - rows.length;
  const path = `/jelentkezes/kosar?alkalmak=${ids.join(',')}`;

  return (
    <div className="page-plain">
      <div className="ff-container" style={{ maxWidth: 860 }}>
        <Link href="/naptar" className="link-arrow">&larr; Vissza az időpontokhoz</Link>
        <h1 className="ff-section-title" style={{ fontSize: 44, marginTop: 14 }}>Jelentkezés</h1>
        <DemoNotice />
        {missing > 0 && (
          <div className="notice notice--warn">
            {missing} kiválasztott alkalom már nem elérhető (lezajlott, elmarad vagy megtelt), ezért kimaradt a listából.
          </div>
        )}
        <div className="form-card form-card--wide">
          {!profile && isSupabaseConfigured && rows.length > 0 ? (
            <div>
              <p style={{ marginBottom: 16 }}>
                {rows.length} alkalmat választottál ki. A jelentkezéshez lépj be, vagy hozz létre egy fiókot; a kiválasztás megmarad.
              </p>
              <div className="ff-btn-Group">
                <Link href={`/belepes?next=${encodeURIComponent(path)}`} className="ff-btn ff-btn--lime">Belépés</Link>
                <Link href={`/regisztracio?next=${encodeURIComponent(path)}`} className="ff-btn ff-btn--outline-dark">Regisztráció</Link>
              </div>
            </div>
          ) : (
            <CartForm rows={rows} phone={profile?.phone} />
          )}
        </div>
      </div>
    </div>
  );
}
