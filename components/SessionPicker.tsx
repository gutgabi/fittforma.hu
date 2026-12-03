'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { formatHuf } from '@/lib/format';
import type { PickerItem } from '@/lib/picker';

const STORAGE_KEY = 'ff_kosar';
type Cart = Record<string, number>; // alkalom azonosító → ár (Ft)

function loadCart(): Cart {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Cart) : {};
  } catch {
    return {};
  }
}

function saveCart(cart: Cart) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    /* privát böngészés: csak az oldalon belül marad meg */
  }
}

export function SessionPicker({
  items,
  initialPillar,
  showPillarFilter = true,
  showFilters = true
}: {
  items: PickerItem[];
  initialPillar?: 'sport' | 'coaching';
  showPillarFilter?: boolean;
  showFilters?: boolean;
}) {
  const [cart, setCart] = useState<Cart>({});
  const [pillar, setPillar] = useState<'mind' | 'sport' | 'coaching'>(initialPillar || 'mind');
  const [type, setType] = useState('mind');
  const [place, setPlace] = useState('mind');

  useEffect(() => setCart(loadCart()), []);

  const update = (next: Cart) => {
    setCart(next);
    saveCart(next);
  };

  const toggle = (it: PickerItem) => {
    const next = { ...cart };
    if (next[it.id] !== undefined) delete next[it.id];
    else next[it.id] = it.priceHuf || 0;
    update(next);
  };

  const types = useMemo(() => Array.from(new Set(items.filter((i) => pillar === 'mind' || i.pillar === pillar).map((i) => i.typeLabel))), [items, pillar]);
  const places = useMemo(
    () => Array.from(new Set(items.filter((i) => i.mode !== 'membership' && i.location).map((i) => i.location))).sort(),
    [items]
  );

  const visible = items.filter(
    (i) =>
      (pillar === 'mind' || i.pillar === pillar) &&
      (type === 'mind' || i.typeLabel === type) &&
      (place === 'mind' || i.location === place)
  );
  const selectableVisible = visible.filter((i) => i.mode === 'select');
  const allVisibleSelected = selectableVisible.length > 0 && selectableVisible.every((i) => cart[i.id] !== undefined);

  const selectAllVisible = () => {
    const next = { ...cart };
    if (allVisibleSelected) selectableVisible.forEach((i) => delete next[i.id]);
    else selectableVisible.forEach((i) => (next[i.id] = i.priceHuf || 0));
    update(next);
  };

  // Hét → nap → alkalmak
  const weeks: { key: string; label: string; days: { key: string; label: string; items: PickerItem[] }[] }[] = [];
  for (const it of visible) {
    let w = weeks.find((x) => x.key === it.weekKey);
    if (!w) weeks.push((w = { key: it.weekKey, label: it.weekLabel, days: [] }));
    let d = w.days.find((x) => x.key === it.dayKey);
    if (!d) w.days.push((d = { key: it.dayKey, label: it.dayLabel, items: [] }));
    d.items.push(it);
  }

  const ids = Object.keys(cart);
  const total = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="picker">
      {showFilters && (
        <div className="picker-filters">
          {showPillarFilter && (
            <div className="filter-bar" role="group" aria-label="Terület">
              {(['mind', 'sport', 'coaching'] as const).map((p) => (
                <button key={p} type="button" className={`filter-chip${pillar === p ? ' is-active' : ''}`} aria-pressed={pillar === p} onClick={() => { setPillar(p); setType('mind'); }}>
                  {p === 'mind' ? 'Minden' : p === 'sport' ? 'FittForma – Sport' : 'Coaching'}
                </button>
              ))}
            </div>
          )}
          <div className="picker-selects">
            {types.length > 1 && (
              <label>
                <span className="ff-form-label">Típus</span>
                <select className="ff-form-select" value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="mind">Minden típus</option>
                  {types.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
            )}
            {places.length > 1 && (
              <label>
                <span className="ff-form-label">Helyszín</span>
                <select className="ff-form-select" value={place} onChange={(e) => setPlace(e.target.value)}>
                  <option value="mind">Minden helyszín</option>
                  {places.map((p) => <option key={p}>{p}</option>)}
                </select>
              </label>
            )}
            {selectableVisible.length > 1 && (
              <button type="button" className="ff-btn ff-btn--outline-dark ff-btn--small picker-all" onClick={selectAllVisible}>
                {allVisibleSelected ? 'Kijelölés visszavonása' : `Mind a ${selectableVisible.length} látható alkalom kijelölése`}
              </button>
            )}
          </div>
        </div>
      )}

      {weeks.length === 0 && <p className="empty">Ebben a szűrésben nincs meghirdetett időpont.</p>}

      {weeks.map((w, i) => {
        const days = (
          <>
          {w.days.map((d) => (
            <div key={d.key} className="picker-day">
              <p className="picker-day-title">{d.label}</p>
              <ul className="picker-list">
                {d.items.map((it) => {
                  const on = cart[it.id] !== undefined;
                  const body = (
                    <>
                      <span className="picker-time">
                        {it.time}
                        {it.endTime && <small>–{it.endTime}</small>}
                      </span>
                      <span className="picker-main">
                        <span className="picker-title">{it.title}</span>
                        <span className="picker-meta">
                          <span className={`pill pill--${it.pillar}`}>{it.typeLabel}</span>
                          {it.location}
                        </span>
                      </span>
                      <span className="picker-side">
                        <span className="picker-price">{it.priceLabel}</span>
                        {it.mode === 'select' && it.spotsLeft != null && (
                          <span className={`picker-spots${it.spotsLeft <= 5 ? ' is-low' : ''}`}>{it.spotsLeft} szabad hely</span>
                        )}
                      </span>
                    </>
                  );
                  if (it.mode === 'select') {
                    return (
                      <li key={it.id}>
                        <label className={`picker-row${on ? ' is-on' : ''}`}>
                          <input type="checkbox" checked={on} onChange={() => toggle(it)} className="picker-check" />
                          <span className="picker-box" aria-hidden="true" />
                          {body}
                        </label>
                      </li>
                    );
                  }
                  return (
                    <li key={it.id}>
                      <div className="picker-row is-static">
                        <span className="picker-box picker-box--none" aria-hidden="true" />
                        {body}
                        <span className="picker-action">
                          {it.mode === 'membership' ? (
                            <Link href="/tagsag" className="link-arrow">Tagság &rarr;</Link>
                          ) : it.mode === 'full' ? (
                            <span className="pill pill--warn">Megtelt</span>
                          ) : (
                            <Link href={`/program/${it.programSlug}`} className="link-arrow">Részletek</Link>
                          )}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          </>
        );
        // Az első két hét (általában az aktuális és a jövő hét) nyitva, a többi lenyitható fül
        if (i < 2) {
          return (
            <section key={w.key} className="picker-week" aria-label={w.label}>
              <h3 className="picker-week-title">{w.label}</h3>
              {days}
            </section>
          );
        }
        const all = w.days.flatMap((d) => d.items);
        const picked = all.filter((it) => cart[it.id] !== undefined).length;
        return (
          <details key={w.key} className="picker-week picker-fold">
            <summary className="picker-fold-summary">
              <span className="picker-fold-title">{w.label}</span>
              <span className="picker-fold-meta">
                {all.length} alkalom
                {picked > 0 && <span className="picker-fold-picked">{picked} kijelölve</span>}
              </span>
              <span className="picker-fold-icon" aria-hidden="true" />
            </summary>
            <div className="picker-fold-body">{days}</div>
          </details>
        );
      })}

      {weeks.length > 2 && <p className="picker-fold-hint">A későbbi hetek alkalmait a fülekre kattintva nyithatod le.</p>}

      {ids.length > 0 && (
        <div className="picker-bar" role="region" aria-label="Kiválasztott alkalmak">
          <div className="ff-container picker-bar-inner">
            <div>
              <strong>{ids.length} alkalom kiválasztva</strong>
              <span className="picker-bar-total"> · összesen {formatHuf(total)}</span>
            </div>
            <div className="actions">
              <button type="button" className="ff-btn ff-btn--outline-dark ff-btn--small" onClick={() => update({})}>
                Törlés
              </button>
              <Link href={`/jelentkezes/kosar?alkalmak=${ids.join(',')}`} className="ff-btn ff-btn--lime">
                Tovább a jelentkezéshez &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function clearStoredCart() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nincs teendő */
  }
}
