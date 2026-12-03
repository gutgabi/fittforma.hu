'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface GalleryImage {
  image: string;
  alt: string;
}

/** Kőfal-szerű képgaléria: a képek a saját arányukban, kattintásra nagyban (nyilakkal léptethetően). */
export function PhotoGallery({ id, eyebrow, title, images }: { id?: string; eyebrow?: string; title?: string; images: GalleryImage[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const show = (i: number) => {
    setOpen(i);
    dialogRef.current?.showModal();
  };
  const close = useCallback(() => {
    dialogRef.current?.close();
    setOpen(null);
  }, []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, step]);

  if (images.length === 0) return null;
  const current = open !== null ? images[open] : null;

  return (
    <section className="section photo-gallery-section tone-cream" id={id} aria-label={title || 'Képgaléria'}>
      <div className="ff-container">
        {(eyebrow || title) && (
          <div className="photo-gallery-head">
            {eyebrow && <span className="ff-section-eyebrow eyebrow-sport">{eyebrow}</span>}
            {title && <h2 className="ff-section-title">{title}</h2>}
          </div>
        )}
        <ul className="photo-gallery">
          {images.map((img, i) => (
            <li key={`${img.image}-${i}`}>
              <button type="button" className="photo-gallery-item" onClick={() => show(i)} aria-label={`${img.alt || 'Kép'} – nagyítás`}>
                <img src={img.image} alt={img.alt} loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        className="photo-lightbox"
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        aria-label="Kép nagyítva"
      >
        {current && (
          <>
            <img src={current.image} alt={current.alt} className="photo-lightbox-img" />
            <button type="button" className="photo-lightbox-close" onClick={close} aria-label="Bezárás">
              ✕
            </button>
            {images.length > 1 && (
              <>
                <button type="button" className="photo-lightbox-nav photo-lightbox-nav--prev" onClick={() => step(-1)} aria-label="Előző kép">
                  ‹
                </button>
                <button type="button" className="photo-lightbox-nav photo-lightbox-nav--next" onClick={() => step(1)} aria-label="Következő kép">
                  ›
                </button>
                <span className="photo-lightbox-count">
                  {open! + 1} / {images.length}
                </span>
              </>
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
