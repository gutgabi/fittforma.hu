import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { getFavoriteIds, getVideo } from '@/lib/data';
import { bunnyEmbedUrl, getBunnyVideo } from '@/lib/bunny';
import { getVideoAccess } from '@/lib/videoAccess';
import { sectionOfCategory, videoCategories } from '@/lib/videoCategories';
import { formatDate } from '@/lib/format';
import { FavoriteButton } from '@/components/FavoriteButton';
import { isSupabaseConfigured } from '@/lib/config';

export const metadata: Metadata = { title: 'Edzésvideó', robots: { index: false } };

export default async function VideoPage({ params }: { params: Promise<{ id: string }> }) {
  const demo = !isSupabaseConfigured;
  if (!demo) await requireUser('/videotar/edzesek');
  const access = demo ? await getVideoAccess() : 'ok';
  if (access === 'login') redirect('/belepes?next=/videotar/edzesek');
  const { id } = await params;

  // Videótár-hozzáférés nélkül egyetlen videó sem nyitható meg: vissza a (zárolt) Videótárba.
  if (access === 'subscription') redirect('/videotar/edzesek');

  // Az RLS miatt aktív tagság nélkül a videó nem jön vissza.
  // Először az adatbázisban keressük, majd a Bunny Stream videótárban (GUID alapján).
  let video = await getVideo(id);
  let fromBunny = false;
  if (!video && access === 'ok') {
    video = await getBunnyVideo(id);
    fromBunny = Boolean(video);
  }
  if (!video) notFound();
  const favs = fromBunny ? [] : await getFavoriteIds();
  const categoryName = fromBunny ? videoCategories.find((c) => c.id === video.category_id)?.name : null;
  const section = fromBunny ? sectionOfCategory(video.category_id) : null;
  const embed = video.bunny_video_id ? bunnyEmbedUrl(video.bunny_video_id) : null;

  return (
    <div className="page-plain">
      <div className="ff-container detail-grid">
        <div>
          <Link href={section ? `/videotar/edzesek?resz=${section.id}` : '/videotar/edzesek'} className="link-arrow">
            &larr; Vissza{section ? `: ${section.name}` : ' a Videótárba'}
          </Link>
          <h1 className="ff-section-title" style={{ fontSize: 'clamp(30px,3vw,44px)', marginTop: 14 }}>{video.title}</h1>
          <div className="player-frame">
            {embed ? (
              <iframe src={embed} title={video.title} allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
            ) : (
              <div className="player-placeholder" style={{ backgroundImage: video.thumbnail_url ? `url(${video.thumbnail_url})` : undefined }}>
                <p>Ehhez az edzéshez még nincs Bunny Stream videó hozzárendelve.</p>
              </div>
            )}
          </div>
          <div className="actions" style={{ margin: '16px 0' }}>
            <FavoriteButton videoId={video.id} initial={favs.includes(video.id)} demo={demo} local={fromBunny} />
          </div>
          {video.description && <div className="prose"><p>{video.description}</p></div>}
        </div>
        <aside className="side-card">
          <h2>Az edzésről</h2>
          <ul className="facts">
            {categoryName && <li><span>Kategória</span><span>{categoryName}</span></li>}
            <li><span>Időtartam</span><span>{video.duration_min} perc</span></li>
            {video.level && <li><span>Szint</span><span>{video.level}</span></li>}
            {video.equipment && <li><span>Eszköz</span><span>{video.equipment}</span></li>}
            {video.recorded_at && <li><span>Rögzítve</span><span>{formatDate(video.recorded_at)}</span></li>}
          </ul>
          {video.chapters?.length > 0 && (
            <>
              <h3 style={{ fontSize: 20 }}>Fejezetek</h3>
              <ul className="facts">
                {video.chapters.map((c) => (
                  <li key={c.time + c.label}><span>{c.time}</span><span>{c.label}</span></li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
