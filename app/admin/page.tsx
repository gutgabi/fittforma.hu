import { isStoragePersistent, listMembers, toPublic, todayHu } from '@/lib/members';
import { AdminDashboard } from './AdminDashboard';

export default async function AdminHome() {
  let loadError = '';
  const members = await listMembers().catch((e) => {
    console.error('[admin] felhasználók betöltése:', e);
    loadError = 'A felhasználókat nem sikerült betölteni az adatbázisból. Ellenőrizd a DATABASE_URL beállítást a Railway-en.';
    return [];
  });
  return (
    <div className="ff-container">
      <AdminDashboard members={members.map(toPublic)} today={todayHu()} persistent={isStoragePersistent()} loadError={loadError} />
    </div>
  );
}
