'use client';

import { useEffect } from 'react';

/** Sikeres jelentkezés után kiüríti a böngészőben tárolt kiválasztást. */
export function CartClearer() {
  useEffect(() => {
    try {
      sessionStorage.removeItem('ff_kosar');
    } catch {
      /* nincs teendő */
    }
  }, []);
  return null;
}
