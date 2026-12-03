import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getVideoAccess } from '@/lib/videoAccess';
import { demoSignOut } from '@/app/actions/demoAuth';
import { requireUser, getProfile, hasActiveSubscription } from '@/lib/auth';
import { getFavoriteIds, getVideoCategories, getVideos } from '@/lib/data';
import { VideoLibrary } from '@/components/VideoLibrary';
import { isSupabaseConfigured } from '@/lib/config';
import { isBunnyConfigured } from '@/lib/bunny';
import { videoCategories } from '@/lib/videoCategories';
import type { Video, VideoCategory } from '@/lib/types';

export const metadata: Metadata = { title: 'Videótár', robots: { index: false } };

export default async function VideoLibraryPage() {
  const demo = !isSupabaseConfigured;
  if (!demo) await requireUser('/videotar/edzesek');
  // Supabase nélkül a Videótár-belépés (felhasználónév + jelszó) véd
  // Supabase nélkül: belépés kell; Videótár-hozzáférés nélkül a videók helyén lakat látszik.
  const access = demo ? await getVideoAccess() : 'ok';
  if (access === 'login') redirect('/belepes?next=/videotar/edzesek');
  // Videótár-hozzáférés nélkül egyetlen videó adatát sem küldjük ki, csak a lakat látszik.
  const locked = demo && access === 'subscription';
  const [profile, active] = await Promise.all([getProfile(), hasActiveSubscription()]);
  const isAdmin = profile?.role === 'admin';

  if (!demo && !active && !isAdmin) {
    return (
      <div className="page-plain">
        <div className="ff-container">
          <div className="form-card" style={{ margin: '0 auto', textAlign: 'center' }}>
            <h1 className="ff-section-title" style={{ fontSize: 40 }}>Videótár</h1>
            <p style={{ marginBottom: 18 }}>A Videótár aktív havi tagsággal érhető el: heti 2 élő edzés és az összes korábbi felvétel.</p>
            <Link href="/tagsag" className="ff-btn ff-btn--lime">Csatlakozom</Link>
          </div>
        </div>
      </div>
    );
  }

  // Bunny Stream: a videók a böngészőből a /api/videotar szerveroldali proxyn keresztül töltődnek be.
  const bunny = isBunnyConfigured();
  const [videos, categories, favs]: [Video[], VideoCategory[], string[]] = bunny || locked
    ? [[], videoCategories, []]
    : await Promise.all([getVideos(), getVideoCategories(), getFavoriteIds()]);

  return (
    <div className="page-plain">
      <div className="ff-container">
        {demo && (
          <form action={demoSignOut} style={{ float: 'right' }}>
            <button type="submit" className="link-arrow" style={{ background: 'none', border: 0, cursor: 'pointer', font: 'inherit' }}>
              Kilépés &rarr;
            </button>
          </form>
        )}
        <span className="ff-section-eyebrow eyebrow-sport">FittForma Videótár</span>
        <h1 className="ff-section-title" style={{ fontSize: 44 }}>Mivel kezdünk ma?</h1>
        <Suspense fallback={null}>
          <VideoLibrary
            source={bunny ? 'bunny' : 'database'}
            videos={videos}
            categories={categories}
            favoriteIds={favs}
            demo={demo}
            locked={locked}
          />
        </Suspense>
      </div>
    </div>
  );
}
