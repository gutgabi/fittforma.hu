'use client';

import { useEffect, useRef, useState } from 'react';

/** „Tovább olvasom” gomb, amely felugró ablakban mutatja a szakasz teljes szövegét. */
export function ReadMoreDialog({
  eyebrow,
  title,
  label = 'Tovább olvasom',
  children
}: {
  eyebrow?: string;
  title: string;
  label?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <button type="button" className="ff-btn ff-btn--sky readmore-btn" onClick={() => setOpen(true)}>
        {label}
        <svg viewBox="0 0 16 12" fill="none" strokeWidth="1.5" aria-hidden="true">
          <line x1="1" y1="6" x2="14" y2="6" />
          <polyline points="9.5,1.5 14,6 9.5,10.5" />
        </svg>
      </button>
      <dialog
        ref={ref}
        className="readmore-dialog"
        aria-label={title}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          // a sötét háttérre kattintva bezáródik
          if (e.target === e.currentTarget) setOpen(false);
        }}
      >
        <div className="readmore-panel">
          <button type="button" className="readmore-close" aria-label="Bezárás" onClick={() => setOpen(false)}>
            <span />
            <span />
          </button>
          {eyebrow && <span className="ff-section-eyebrow readmore-eyebrow">{eyebrow}</span>}
          <h2 className="readmore-title">{title}</h2>
          <span className="readmore-rule" aria-hidden="true" />
          <div className="readmore-body">{children}</div>
        </div>
      </dialog>
    </>
  );
}
