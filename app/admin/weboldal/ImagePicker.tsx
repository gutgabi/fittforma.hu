'use client';

import { useEffect, useRef, useState } from 'react';

interface MediaItem {
  id: string;
  name: string;
  url: string;
  size: number;
  width: number | null;
  height: number | null;
  createdAt: string;
  builtIn?: boolean;
}

const MAX_EDGE = 2400;

/** Feltöltés előtt a túl nagy fotókat a böngészőben kicsinyítjük (max. 2400 px), hogy gyorsan töltsön az oldal. */
async function prepare(file: File): Promise<{ blob: Blob; name: string; width: number; height: number }> {
  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { blob: file, name: file.name, width: 0, height: 0 };
  }
  const { width, height } = bitmap;
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const small = scale === 1 && file.size <= 1.5 * 1024 * 1024;
  if (small || file.type === 'image/gif') {
    bitmap.close();
    return { blob: file, name: file.name, width, height };
  }
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { blob: file, name: file.name, width, height };
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  // a PNG megmarad PNG-nek (átlátszó háttér, pl. logó), minden más JPG lesz
  const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, type, 0.86));
  if (!blob) return { blob: file, name: file.name, width, height };
  const base = file.name.replace(/\.[^.]+$/, '');
  return { blob, name: `${base}.${type === 'image/png' ? 'png' : 'jpg'}`, width: w, height: h };
}

export function ImagePicker({ onClose, onSelect }: { onClose: () => void; onSelect: (url: string) => void }) {
  const [tab, setTab] = useState<'uploaded' | 'builtIn'>('uploaded');
  const [uploaded, setUploaded] = useState<MediaItem[]>([]);
  const [builtIn, setBuiltIn] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
    fetch('/api/admin/kepek', { cache: 'no-store' })
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || 'A képtárat nem sikerült betölteni.');
        setUploaded(data.uploaded || []);
        setBuiltIn(data.builtIn || []);
        if (!data.uploaded?.length) setTab('builtIn');
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const upload = async (file: File) => {
    setError('');
    if (!file.type.startsWith('image/')) {
      setError('Csak képfájlt lehet feltölteni.');
      return;
    }
    setBusy(true);
    try {
      const p = await prepare(file);
      const fd = new FormData();
      fd.append('file', p.blob, p.name);
      fd.append('name', p.name);
      fd.append('width', String(p.width));
      fd.append('height', String(p.height));
      const r = await fetch('/api/admin/kepek', { method: 'POST', body: fd });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'A feltöltés nem sikerült.');
      setUploaded((u) => [data.item, ...u]);
      onSelect(data.item.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'A feltöltés nem sikerült.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    setError('');
    const r = await fetch(`/api/admin/kepek?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (!r.ok) setError((await r.json().catch(() => ({}))).error || 'A képet nem sikerült törölni.');
    else setUploaded((u) => u.filter((m) => m.id !== id));
    setConfirmDel(null);
  };

  const list = tab === 'uploaded' ? uploaded : builtIn;

  return (
    <dialog
      ref={dialogRef}
      className="cms-picker"
      aria-label="Kép kiválasztása"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cms-picker-panel">
        <div className="cms-picker-head">
          <h2>Kép kiválasztása</h2>
          <button type="button" className="cms-picker-close" onClick={onClose} aria-label="Bezárás">
            ✕
          </button>
        </div>
        <div
          className={`cms-drop${busy ? ' is-busy' : ''}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) void upload(f);
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
              e.target.value = '';
            }}
          />
          <button type="button" className="ff-btn ff-btn--lime ff-btn--small" disabled={busy} onClick={() => fileRef.current?.click()}>
            {busy ? 'Feltöltés…' : 'Új kép feltöltése'}
          </button>
          <span>vagy húzd ide a képet a gépedről (JPG, PNG, WebP; a nagy fotókat automatikusan kicsinyítjük)</span>
        </div>
        {error && <div className="notice notice--warn">{error}</div>}
        <div className="cms-picker-tabs">
          <button type="button" className={`filter-chip${tab === 'uploaded' ? ' is-active' : ''}`} onClick={() => setTab('uploaded')}>
            Feltöltött képek ({uploaded.length})
          </button>
          <button type="button" className={`filter-chip${tab === 'builtIn' ? ' is-active' : ''}`} onClick={() => setTab('builtIn')}>
            A weboldal képei ({builtIn.length})
          </button>
        </div>
        {loading ? (
          <p className="cms-help">Betöltés…</p>
        ) : list.length === 0 ? (
          <p className="cms-help">{tab === 'uploaded' ? 'Még nincs feltöltött kép.' : 'Nincs kép.'}</p>
        ) : (
          <div className="cms-picker-grid">
            {list.map((m) => (
              <div key={m.id} className="cms-picker-item">
                <button type="button" className="cms-picker-thumb" onClick={() => onSelect(m.url)} title={m.name}>
                  <img src={m.url} alt="" loading="lazy" />
                </button>
                <span className="cms-picker-name">{m.name}</span>
                {!m.builtIn &&
                  (confirmDel === m.id ? (
                    <span className="cms-picker-del">
                      Törlöd?{' '}
                      <button type="button" onClick={() => remove(m.id)}>
                        Igen
                      </button>{' '}
                      <button type="button" onClick={() => setConfirmDel(null)}>
                        Nem
                      </button>
                    </span>
                  ) : (
                    <button type="button" className="cms-picker-del-btn" onClick={() => setConfirmDel(m.id)}>
                      Törlés
                    </button>
                  ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </dialog>
  );
}
