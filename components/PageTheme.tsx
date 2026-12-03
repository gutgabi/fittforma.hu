'use client';

import { useEffect } from 'react';

/**
 * Az oldal színvilága: a Coaching oldalakon a teljes oldal (felső sáv, fejléc, gombok, lábléc)
 * zöld helyett türkiz. A <html data-theme> attribútumot állítja, és elhagyáskor visszaállítja.
 */
export function PageTheme({ theme }: { theme: 'coaching' }) {
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);
  return null;
}
