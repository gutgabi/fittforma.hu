import { NextResponse } from 'next/server';
import { BunnyError, getBunnyVideos, isBunnyConfigured } from '@/lib/bunny';
import { getVideoAccess } from '@/lib/videoAccess';
import { UNCATEGORIZED_ID, uncategorizedCategory, videoCategories, videoSections } from '@/lib/videoCategories';

// Szerveroldali proxy a Bunny Stream API felé: az API-kulcs soha nem jut el a böngészőbe.
export const dynamic = 'force-dynamic';

const noStore = { 'Cache-Control': 'private, no-store' };

export async function GET() {
  const access = await getVideoAccess();
  if (access === 'login') {
    return NextResponse.json({ error: 'A Videótár megtekintéséhez jelentkezz be.' }, { status: 401, headers: noStore });
  }
  // Regisztrált, de az admin még nem adott hozzáférést: egyetlen videót sem küldünk ki (cím, kép, azonosító sem),
  // csak azt, hogy részenként hány videó vár rá – a felületen lakat jelenik meg a videók helyén.
  if (access === 'subscription') {
    const all = isBunnyConfigured() ? await getBunnyVideos().catch(() => []) : [];
    const totals = Object.fromEntries(
      videoSections.map((s) => [s.id, all.filter((v) => v.category_id && s.categoryIds.includes(v.category_id)).length])
    );
    return NextResponse.json({ locked: true, totals, categories: videoCategories, videos: [] }, { headers: noStore });
  }

  if (!isBunnyConfigured()) {
    return NextResponse.json({ error: 'A videótár még nincs beállítva.' }, { status: 503, headers: noStore });
  }

  try {
    const videos = await getBunnyVideos();
    const categories = videos.some((v) => v.category_id === UNCATEGORIZED_ID)
      ? [...videoCategories, uncategorizedCategory]
      : videoCategories;
    const slim = (v: (typeof videos)[number]) => ({
      id: v.id,
      title: v.title,
      category_id: v.category_id,
      duration_min: v.duration_min,
      recorded_at: v.recorded_at,
      thumbnail_url: v.thumbnail_url
    });

    return NextResponse.json({ categories, videos: videos.map(slim) }, { headers: noStore });
  } catch (err) {
    const status = err instanceof BunnyError ? err.status : 502;
    console.error('[videotar] Bunny Stream hiba:', err);
    return NextResponse.json(
      { error: 'A videókat most nem sikerült betölteni. Kérjük, próbáld újra pár perc múlva.' },
      { status: status >= 500 ? 502 : status, headers: noStore }
    );
  }
}
