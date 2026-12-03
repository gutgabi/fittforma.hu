'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

type Device = 'desktop' | 'mobile';
const WIDTH: Record<Device, number> = { desktop: 1280, mobile: 390 };

interface Frame {
  id: number;
  src: string;
  /** új lapbetöltésnél a szekcióhoz görgetünk, frissítésnél megtartjuk a görgetést */
  keepScroll: boolean;
}

/**
 * Élő előnézet: a valódi oldal töltődik be piszkozat módban (?elonezet=1), így pontosan úgy néz ki, ahogy publikálás után.
 * Frissítéskor az új változat a háttérben töltődik be, és csak betöltés után cseréljük (nincs villogás).
 */
export function PreviewPane({
  src,
  jumpKey,
  onJump,
  path,
  anchor,
  busy
}: {
  src: string;
  jumpKey: number;
  onJump: () => void;
  path: string;
  anchor: string;
  busy: boolean;
}) {
  const [device, setDevice] = useState<Device>('desktop');
  const [frames, setFrames] = useState<Frame[]>([{ id: 0, src, keepScroll: false }]);
  const [shown, setShown] = useState(0);
  const [boxWidth, setBoxWidth] = useState(800);
  const boxRef = useRef<HTMLDivElement>(null);
  const refs = useRef(new Map<number, HTMLIFrameElement>());
  const lastJump = useRef(jumpKey);
  const nextId = useRef(1);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxWidth(el.clientWidth));
    ro.observe(el);
    setBoxWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // új változat: a háttérben betöltjük
  useEffect(() => {
    const keepScroll = lastJump.current === jumpKey;
    lastJump.current = jumpKey;
    setFrames((fs) => {
      if (fs[fs.length - 1]?.src === src) return fs;
      const id = nextId.current++;
      return [...fs.filter((f) => f.id === shown), { id, src, keepScroll }];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const onLoad = (f: Frame) => {
    const el = refs.current.get(f.id);
    const prev = refs.current.get(shown);
    try {
      const win = el?.contentWindow;
      if (win) {
        // a lap saját sima görgetése ne animálja az ugrást
        win.document.documentElement.style.scrollBehavior = 'auto';
        if (f.keepScroll && prev && prev !== el && prev.contentWindow) {
          win.scrollTo({ top: prev.contentWindow.scrollY, behavior: 'instant' as ScrollBehavior });
        } else {
          const target = win.document.getElementById(anchor);
          if (target) win.scrollTo({ top: Math.max(0, target.getBoundingClientRect().top + win.scrollY - 90), behavior: 'instant' as ScrollBehavior });
        }
        highlight(win, anchor, !f.keepScroll);
      }
    } catch {
      /* más eredetű oldal: nincs teendő */
    }
    setShown(f.id);
    setFrames((fs) => fs.filter((x) => x.id === f.id || x.id > f.id));
  };

  const width = WIDTH[device];
  const scale = device === 'desktop' ? Math.min(1, boxWidth / width) : 1;
  const viewportH = 'calc(100vh - 210px)';

  return (
    <div className="cms-preview">
      <div className="cms-preview-bar">
        <span className="cms-preview-title">
          Előnézet {busy && <span className="cms-preview-busy">· frissül…</span>}
        </span>
        <div className="cms-preview-tools">
          <button type="button" className={`filter-chip${device === 'desktop' ? ' is-active' : ''}`} onClick={() => setDevice('desktop')}>
            Számítógép
          </button>
          <button type="button" className={`filter-chip${device === 'mobile' ? ' is-active' : ''}`} onClick={() => setDevice('mobile')}>
            Mobil
          </button>
          <button type="button" className="filter-chip" onClick={onJump} title="Ugrás a szerkesztett szekcióhoz">
            Ugrás a szekcióhoz
          </button>
          <a className="filter-chip" href={`${path}?elonezet=1#${anchor}`} target="_blank" rel="noopener noreferrer">
            Megnyitás új lapon ↗
          </a>
        </div>
      </div>
      <div ref={boxRef} className={`cms-preview-box cms-preview-box--${device}`} style={{ height: viewportH }}>
        <div
          className="cms-preview-stage"
          style={{
            width,
            height: device === 'desktop' ? `calc((100vh - 210px) / ${scale})` : '100%',
            transform: scale !== 1 ? `scale(${scale})` : undefined
          }}
        >
          {frames.map((f) => (
            <iframe
              key={f.id}
              ref={(el) => {
                if (el) refs.current.set(f.id, el);
                else refs.current.delete(f.id);
              }}
              src={f.src}
              title="A szekció előnézete"
              className={`cms-preview-frame${f.id === shown ? ' is-shown' : ''}`}
              onLoad={() => onLoad(f)}
            />
          ))}
        </div>
      </div>
      <p className="cms-preview-note">
        Az előnézet a még nem publikált módosításokat is mutatja. A látogatók csak a <strong>Publikálás</strong> után látják.
      </p>
    </div>
  );
}

/** A szerkesztett szekciót egy pillanatra kiemeljük, hogy könnyű legyen megtalálni. */
function highlight(win: Window, anchor: string, flash: boolean) {
  const doc = win.document;
  const el = doc.getElementById(anchor);
  if (!el) return;
  if (!doc.getElementById('cms-preview-style')) {
    const st = doc.createElement('style');
    st.id = 'cms-preview-style';
    st.textContent = `
      [data-cms-active]{outline:3px dashed rgba(182,204,60,.95);outline-offset:-3px}
      @keyframes cmsflash{0%{box-shadow:inset 0 0 0 9999px rgba(182,204,60,.18)}100%{box-shadow:inset 0 0 0 9999px rgba(182,204,60,0)}}
      [data-cms-flash]{animation:cmsflash 1.2s ease-out 1}
    `;
    doc.head.appendChild(st);
  }
  el.setAttribute('data-cms-active', '');
  if (flash) {
    el.setAttribute('data-cms-flash', '');
    win.setTimeout(() => el.removeAttribute('data-cms-flash'), 1300);
  }
}
