'use client';

import { useEffect } from 'react';

/** Az eredeti főoldal működése: hero háttérváltó és a vélemények automatikus léptetése. */
export function HomeInteractions() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];

    // Hero háttérváltó
    const heroSection = document.getElementById('on-demand');
    const heroSlides = Array.from(document.querySelectorAll<HTMLElement>('.hero-slide-img'));
    const heroDots = Array.from(document.querySelectorAll<HTMLElement>('.hero-dot'));
    heroDots.forEach((dot) => {
      const onClick = () => {
        const idx = dot.getAttribute('data-target-slide') || '0';
        heroSection?.setAttribute('data-slide', idx);
        heroSlides.forEach((img) => img.classList.toggle('is-active', img.getAttribute('data-slide-index') === idx));
        heroDots.forEach((d) => d.classList.toggle('is-active', d === dot));
      };
      dot.addEventListener('click', onClick);
      cleanups.push(() => dot.removeEventListener('click', onClick));
    });

    // Vélemények slider
    const slides = Array.from(document.querySelectorAll<HTMLElement>('.testimonial-minimal-slide'));
    const dots = Array.from(document.querySelectorAll<HTMLElement>('.testimonial-dot'));
    const prev = document.getElementById('prevTestimonialBtn');
    const next = document.getElementById('nextTestimonialBtn');
    const section = document.getElementById('velemenyek');
    let current = 0;
    let timer: ReturnType<typeof setInterval> | null = null;

    const show = (idx: number) => {
      if (!slides.length) return;
      current = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    };
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };
    const start = () => {
      stop();
      timer = setInterval(() => show(current + 1), 6000);
    };
    const on = (el: Element | null, ev: string, fn: () => void) => {
      if (!el) return;
      el.addEventListener(ev, fn);
      cleanups.push(() => el.removeEventListener(ev, fn));
    };

    if (slides.length) {
      on(prev, 'click', () => { show(current - 1); start(); });
      on(next, 'click', () => { show(current + 1); start(); });
      dots.forEach((d) => on(d, 'click', () => { show(parseInt(d.getAttribute('data-target-testimonial') || '0', 10)); start(); }));
      on(section, 'mouseenter', stop);
      on(section, 'mouseleave', start);
      start();
    }

    return () => {
      stop();
      cleanups.forEach((c) => c());
    };
  }, []);

  return null;
}
