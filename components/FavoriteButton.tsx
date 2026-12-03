'use client';

import { useEffect, useState, useTransition } from 'react';
import { toggleFavorite } from '@/app/actions/account';

const LOCAL_KEY = 'ff_videotar_kedvencek';

function readLocal(): string[] {
  try {
    const arr = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function FavoriteButton({
  videoId,
  initial,
  demo = false,
  local = false
}: {
  videoId: string;
  initial: boolean;
  demo?: boolean;
  /** Bunny Stream videóknál a kedvencek a böngészőben tárolódnak */
  local?: boolean;
}) {
  const [on, setOn] = useState(initial);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (local) setOn(readLocal().includes(videoId));
  }, [local, videoId]);

  const toggleLocal = () => {
    const list = readLocal();
    const next = list.includes(videoId) ? list.filter((x) => x !== videoId) : [...list, videoId];
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
    } catch {}
    setOn(next.includes(videoId));
  };
  return (
    <button
      type="button"
      className={`fav-btn${on ? ' is-on' : ''}`}
      aria-pressed={on}
      disabled={pending}
      onClick={() => (local ? toggleLocal() : demo ? setOn((v) => !v) : start(async () => setOn(await toggleFavorite(videoId))))}
    >
      &#9829; {on ? 'Kedvencekben' : 'Kedvencekhez'}
    </button>
  );
}
