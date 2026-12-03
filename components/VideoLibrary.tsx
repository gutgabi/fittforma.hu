'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Video, VideoCategory } from '@/lib/types';
import { videoSections } from '@/lib/videoCategories';

const durations = [
  { key: 'all', label: 'Bármennyi', test: () => true },
  { key: 'short', label: 'max. 25 perc', test: (m: number) => m <= 25 },
  { key: 'medium', label: '26–40 perc', test: (m: number) => m > 25 && m <= 40 },
  { key: 'long', label: '40 perc felett', test: (m: number) => m > 40 }
];

/** A Bunny Streamből érkező videó a szerveroldali proxyn keresztül (az API-kulcs nélkül). */
interface StreamVideo {
  id: string;
  title: string;
  category_id: string | null;
  duration_min: number;
  recorded_at: string | null;
  thumbnail_url: string | null;
}

type Tile = {
  id: string;
  title: string;
  category_id: string | null;
  duration_min: number;
  thumbnail_url: string | null;
  thumb_position?: string | null;
  level?: string | null;
};

const FAV_KEY = 'ff_videotar_kedvencek';

function readLocalFavs(): string[] {
  try {
    const raw = localStorage.getItem(FAV_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

/** Ékezet- és kisbetű-független keresés („alakformalo” is megtalálja az „Alakformáló”-t). */
function fold(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

export function VideoLibrary({
  videos = [],
  categories: initialCategories = [],
  favoriteIds = [],
  source = 'database',
  locked: lockedProp = false
}: {
  videos?: Video[];
  categories?: VideoCategory[];
  favoriteIds?: string[];
  demo?: boolean;
  /** 'bunny': a videók a /api/videotar proxyn keresztül, élőben érkeznek a Bunny Streamből */
  source?: 'database' | 'bunny';
  /** a szerver már tudja, hogy nincs Videótár-hozzáférés: lakat, videók nélkül */
  locked?: boolean;
}) {
  const live = source === 'bunny';
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // A kiválasztott fő rész (Mozgás / Motiváció / Receptek) az URL-ben van, így a vissza gomb is működik.
  const sectionId = live ? searchParams.get('resz') : null;
  const section = videoSections.find((s) => s.id === sectionId) || null;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [dur, setDur] = useState('all');
  const [favOnly, setFavOnly] = useState(false);

  const [streamVideos, setStreamVideos] = useState<StreamVideo[]>([]);
  const [streamCategories, setStreamCategories] = useState<VideoCategory[]>(initialCategories);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>(live ? 'loading' : 'ready');
  const [error, setError] = useState('');
  const [localFavs, setLocalFavs] = useState<string[]>([]);
  // Zárolt Videótár: az admin még nem adott hozzáférést, a szerver egy videót sem küld, csak a részenkénti darabszámot
  const [locked, setLocked] = useState(false);
  const [totals, setTotals] = useState<Record<string, number>>({});

  const load = useCallback(async () => {
    setStatus('loading');
    setError('');
    try {
      const res = await fetch('/api/videotar', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'A videókat most nem sikerült betölteni.');
      setStreamVideos(Array.isArray(data.videos) ? data.videos : []);
      setLocked(Boolean(data.locked));
      setTotals(data.totals && typeof data.totals === 'object' ? data.totals : {});
      if (Array.isArray(data.categories)) setStreamCategories(data.categories);
      setStatus('ready');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'A videókat most nem sikerült betölteni.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (!live) return;
    setLocalFavs(readLocalFavs());
    load();
  }, [live, load]);

  useEffect(() => {
    setCat('all');
    setQ('');
    setDur('all');
    setFavOnly(false);
  }, [sectionId]);

  const openSection = (id: string | null) => {
    router.push(id ? `${pathname}?resz=${id}` : pathname, { scroll: false });
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allCategories = live ? streamCategories : initialCategories;
  // Élő módban csak a három fő rész kategóriái jelennek meg; a kiválasztott rész a saját kategóriáit mutatja.
  const sectionCategoryIds = section ? section.categoryIds : videoSections.flatMap((s) => s.categoryIds);
  const categories = live ? allCategories.filter((c) => sectionCategoryIds.includes(c.id)) : allCategories;
  const tiles: Tile[] = live
    ? streamVideos.filter((v) => v.category_id && sectionCategoryIds.includes(v.category_id))
    : videos;
  const favs = useMemo(() => new Set(live ? localFavs : favoriteIds), [live, localFavs, favoriteIds]);


  const needle = fold(q.trim());
  // A kategória és a keresés együtt szűr: kiválasztott kategórián belül keres.
  const list = tiles.filter((v) => {
    const d = durations.find((x) => x.key === dur)!;
    return (
      (cat === 'all' || v.category_id === cat) &&
      d.test(v.duration_min) &&
      (!favOnly || favs.has(v.id)) &&
      (!needle || fold(v.title).includes(needle))
    );
  });

  if (status === 'error') {
    return (
      <div className="library-empty" role="alert">
        <span className="library-empty-icon" aria-hidden="true">!</span>
        <h2>Nem sikerült betölteni a videókat</h2>
        <p>{error}</p>
        <button type="button" className="ff-btn ff-btn--lime" onClick={load}>
          Újrapróbálom
        </button>
      </div>
    );
  }

  // Hozzáférés nélkül: egyetlen videó sem látszik, csak a lakat a videók helyén
  if (lockedProp || (live && locked)) {
    return (
      <div className="vlocked">
        <div className="vlocked-panel" role="note">
          <span className="vlocked-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
              <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
              <circle cx="12" cy="15.5" r="1.3" />
            </svg>
          </span>
          <div>
            <h2>A Videótár még zárolva van</h2>
            <p>
              A regisztrációd megérkezett. A videók akkor jelennek meg itt, amikor a tagsági díj rendezése után engedélyezzük a
              hozzáférésedet. Kérdésed van? Írj nekünk bátran.
            </p>
          </div>
          <Link href="/kapcsolat" className="ff-btn ff-btn--lime">Kapcsolatfelvétel</Link>
        </div>
        <div className="vlocked-grid" aria-hidden="true">
          {videoSections.map((sec) => (
            <div key={sec.id} className="vlocked-tile">
              <span className="vlocked-tile-lock">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="4.5" y="10.5" width="15" height="10" rx="2.2" />
                  <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                </svg>
              </span>
              <span className="vlocked-tile-name">{sec.name}</span>
              {status === 'ready' && (totals[sec.id] ?? 0) > 0 && <span className="vlocked-tile-count">{totals[sec.id]} videó</span>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (live && !section) {
    return (
      <>
      <div className="vsection-grid">
        {videoSections.map((sec) => {
          const secVideos = streamVideos.filter((v) => v.category_id && sec.categoryIds.includes(v.category_id));
          const cover = secVideos.find((v) => v.thumbnail_url)?.thumbnail_url || sec.fallbackImage;
          return (
            <button key={sec.id} type="button" className={`vsection-card vsection-card--${sec.id}`} onClick={() => openSection(sec.id)}>
              <span className="vsection-media">
                <img src={cover} alt="" loading="lazy" decoding="async" />
              </span>
              <span className="vsection-body">
                <span className="vsection-title">{sec.name}</span>
                <span className="vsection-desc">{sec.description}</span>
                <span className="vsection-meta">
                  {status === 'loading' ? 'Betöltés…' : `${secVideos.length} videó`}
                  <span aria-hidden="true"> &rarr;</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      </>
    );
  }

  const sectionBar = live && section && (
    <div className="vsection-bar">
      <button type="button" className="link-arrow vsection-back" onClick={() => openSection(null)}>
        &larr; Vissza: Mozgás · Motiváció · Receptek
      </button>
      <h2 className="vsection-heading">{section.name}</h2>
    </div>
  );

  if (status === 'ready' && tiles.length === 0) {
    return (
      <div>
      {sectionBar}
      <div className="library-empty">
        <span className="library-empty-icon" aria-hidden="true">&#9654;</span>
        <h2>Az első edzésvideók hamarosan felkerülnek</h2>
        <p>Az élő edzések felvételei kategóriák szerint rendezve itt jelennek meg. Addig is tornázz velünk élőben a zárt Facebook-csoportban.</p>
        <div className="library-empty-cats">
          {categories.map((c) => (
            <span key={c.id} className={`pill pill--${c.accent === 'turquoise' ? 'coaching' : 'sport'}`}>{c.name}</span>
          ))}
        </div>
      </div>
      </div>
    );
  }

  const loading = status === 'loading';

  const showCategoryChips = categories.length > 1;

  return (
    <div>
      {sectionBar}
      <div className="form-row-2" style={{ marginBottom: 14 }}>
        <input
          className="ff-form-input"
          type="search"
          placeholder="Keresés a videók között…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Keresés"
        />
        <select className="ff-form-select" value={dur} onChange={(e) => setDur(e.target.value)} aria-label="Időtartam">
          {durations.map((d) => (
            <option key={d.key} value={d.key}>{d.label}</option>
          ))}
        </select>
      </div>
      <div className="filter-bar">
        <button type="button" className={`filter-chip${cat === 'all' && !favOnly ? ' is-active' : ''}`} onClick={() => { setCat('all'); setFavOnly(false); }}>
          Összes
        </button>
        <button type="button" className={`filter-chip${favOnly ? ' is-active' : ''}`} onClick={() => setFavOnly((f) => !f)}>
          &#9829; Kedvenceim
        </button>
        {showCategoryChips && categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`filter-chip${cat === c.id ? ' is-active' : ''}`}
            aria-pressed={cat === c.id}
            onClick={() => setCat(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>
      <p className="session-meta" style={{ marginBottom: 14 }} aria-live="polite">
        {loading
          ? 'Videók betöltése…'
          : `${list.length} ${section && section.id !== 'mozgas' ? 'videó' : 'edzésvideó'}`}
      </p>

      {loading ? (
        <div className="video-grid" aria-busy="true" aria-label="Videók betöltése">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="video-tile video-tile--loading" aria-hidden="true">
              <div className="video-tile-media" />
              <div className="video-tile-body">
                <span className="video-skeleton-line" style={{ width: '38%' }} />
                <span className="video-skeleton-line" style={{ width: '82%' }} />
                <span className="video-skeleton-line" style={{ width: '55%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : list.length === 0 ? (
        <p className="empty">Nincs a szűrésnek megfelelő videó.</p>
      ) : (
        <div className="video-grid">
          {list.map((v) => {
            const inner = (
              <>
                <div className="video-tile-media">
                  {v.thumbnail_url && (
                    <img src={v.thumbnail_url} alt="" loading="lazy" decoding="async" style={{ objectPosition: v.thumb_position || 'center' }} />
                  )}
                  <span className="video-tile-duration">{`${v.duration_min} perc`}</span>
                </div>
                <div className="video-tile-body">
                  <span className="pill pill--sport" style={{ alignSelf: 'flex-start' }}>
                    {categories.find((c) => c.id === v.category_id)?.name || 'Edzés'}
                  </span>
                  <span className="video-tile-title">{favs.has(v.id) ? '♥ ' : ''}{v.title}</span>
                  {v.level && <span className="session-meta">{v.level}</span>}
                </div>
              </>
            );
            // Kattintásra az edzésrészletező oldal nyílik meg, rajta a videóhoz rendelt Bunny Stream lejátszóval
            return (
              <Link key={v.id} href={`/videotar/edzesek/${v.id}`} className="video-tile">
                {inner}
              </Link>
            );
          })}
        </div>
      )}

    </div>
  );
}
