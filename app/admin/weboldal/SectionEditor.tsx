'use client';

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { Field, ItemsField, LinesField, SectionDef, SimpleField } from '@/lib/cms/fields';
import type { PageDef } from '@/lib/cms/schema';
import { discardDraft, publishSection, saveDraft, type CmsResult } from './actions';
import { ImagePicker } from './ImagePicker';
import { PreviewPane } from './PreviewPane';

type Values = Record<string, unknown>;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const defaultsOf = (s: SectionDef): Values => Object.fromEntries(Object.entries(s.fields).map(([k, f]) => [k, f.default]));
const timeHu = (iso: string) => new Date(iso).toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' });
const dateHu = (iso: string) =>
  new Date(iso).toLocaleString('hu-HU', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });

export function SectionEditor({
  section,
  page,
  initial,
  published: publishedProp,
  hasDraft: hasDraftProp,
  publishedAt
}: {
  section: SectionDef;
  page: PageDef;
  initial: Values;
  published: Values;
  hasDraft: boolean;
  publishedAt: string | null;
}) {
  const router = useRouter();
  const [values, setValues] = useState<Values>(initial);
  const [published, setPublished] = useState<Values>(publishedProp);
  const [hasDraft, setHasDraft] = useState(hasDraftProp);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [msg, setMsg] = useState<CmsResult>({});
  const [version, setVersion] = useState(0);
  const [jump, setJump] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pending, start] = useTransition();
  const [picker, setPicker] = useState<null | ((url: string) => void)>(null);

  const defaults = useMemo(() => defaultsOf(section), [section]);
  const dirty = !same(values, published);
  const isOriginal = same(values, defaults);

  // Automatikus piszkozatmentés: a gépelés után kicsivel elmentjük, és frissül az előnézet.
  const seq = useRef(0);
  const first = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(values);
  latest.current = values;

  const flush = useCallback(async () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const my = ++seq.current;
    setSaving(true);
    const r = await saveDraft(section.id, latest.current);
    if (my !== seq.current) return r;
    setSaving(false);
    if (r.error) setMsg({ error: r.error });
    else {
      setSavedAt(r.savedAt || null);
      setHasDraft(Boolean(r.hasDraft));
      setVersion((v) => v + 1);
    }
    return r;
  }, [section.id]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setMsg({});
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void flush();
    }, 700);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [values, flush]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (timer.current || saving) e.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saving]);

  const set = (key: string, v: unknown) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    if (key === 'visible' && v === true) setJump((j) => j + 1);
  };

  const publish = () =>
    start(async () => {
      if (timer.current) await flush();
      const r = await publishSection(section.id, latest.current);
      setMsg(r);
      if (!r.error) {
        setPublished(latest.current);
        setHasDraft(false);
        setVersion((v) => v + 1);
        router.refresh();
      }
    });

  const discard = () =>
    start(async () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      seq.current++;
      const r = await discardDraft(section.id);
      setMsg(r);
      if (!r.error) {
        first.current = true; // ne mentse újra piszkozatként
        setValues(published);
        setHasDraft(false);
        setSaving(false);
        setVersion((v) => v + 1);
        router.refresh();
      }
    });

  const previewSrc = `${page.path}?elonezet=1&v=${version}#${section.anchor}`;

  return (
    <div className="cms-editor">
      <div className="cms-form">
        <div className="cms-head">
          <p className="cms-crumb">{page.label}</p>
          <h1 className="cms-title">{section.title}</h1>
          {section.description && <p className="cms-desc">{section.description}</p>}
          <p className="cms-state" aria-live="polite">
            {saving ? (
              <span className="cms-state-saving">Mentés…</span>
            ) : dirty ? (
              <span className="cms-state-draft">
                Nem publikált módosítások{savedAt ? ` · piszkozat mentve ${timeHu(savedAt)}` : hasDraft ? ' · piszkozat mentve' : ''}
              </span>
            ) : (
              <span className="cms-state-ok">
                A weboldalon ez a változat látszik{publishedAt ? ` · publikálva ${dateHu(publishedAt)}` : isOriginal ? ' (eredeti)' : ''}
              </span>
            )}
          </p>
          <div className="cms-actions">
            <button type="button" className="ff-btn ff-btn--lime ff-btn--small" disabled={pending || !dirty} onClick={publish}>
              {pending ? 'Folyamatban…' : 'Publikálás'}
            </button>
            {(dirty || hasDraft) && (
              <button type="button" className="ff-btn ff-btn--small fadm-ghost" disabled={pending} onClick={discard}>
                Módosítások elvetése
              </button>
            )}
            {!isOriginal &&
              (confirmReset ? (
                <span className="cms-confirm">
                  Minden mező az eredeti szövegre és képre áll vissza (piszkozatként).
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => {
                      setValues(defaults);
                      setConfirmReset(false);
                    }}
                  >
                    Igen
                  </button>
                  <button type="button" className="filter-chip" onClick={() => setConfirmReset(false)}>
                    Mégse
                  </button>
                </span>
              ) : (
                <button type="button" className="fadm-link" onClick={() => setConfirmReset(true)}>
                  Eredeti tartalom visszaállítása
                </button>
              ))}
          </div>
          {msg.ok && <div className="notice notice--ok" role="status">{msg.ok}</div>}
          {msg.error && <div className="notice notice--warn" role="alert">{msg.error}</div>}
        </div>

        <div className="cms-fields">
          {Object.entries(section.fields).map(([key, f]) => (
            <FieldEditor
              key={key}
              id={`f-${key}`}
              field={f}
              value={values[key]}
              onChange={(v) => set(key, v)}
              onPickImage={(cb) => setPicker(() => cb)}
              imageUrl={f.type === 'focus' ? String(values[f.image] ?? '') : undefined}
            />
          ))}
        </div>
        <p className="cms-hint">
          Tipp: a hosszabb szövegekben <code>**így**</code> lesz <strong>félkövér</strong>, <code>[link szövege](/kapcsolat)</code> pedig
          link.
        </p>
      </div>

      <PreviewPane
        src={previewSrc}
        jumpKey={jump}
        onJump={() => {
          setJump((j) => j + 1);
          setVersion((v) => v + 1);
        }}
        path={page.path}
        anchor={section.anchor}
        busy={saving}
      />

      {picker && (
        <ImagePicker
          onClose={() => setPicker(null)}
          onSelect={(url) => {
            picker(url);
            setPicker(null);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Mezők                                                               */
/* ------------------------------------------------------------------ */

function FieldEditor({
  id,
  field,
  value,
  onChange,
  onPickImage,
  imageUrl
}: {
  id: string;
  field: Field;
  value: unknown;
  onChange: (v: unknown) => void;
  onPickImage: (cb: (url: string) => void) => void;
  imageUrl?: string;
}) {
  const changed = !same(value, field.default);
  const reset = changed ? (
    <button type="button" className="cms-reset" onClick={() => onChange(field.default)} title="Az eredeti tartalom visszaállítása">
      eredeti
    </button>
  ) : null;

  if (field.type === 'toggle') {
    const checked = Boolean(value);
    return (
      <div className={`cms-field cms-field--toggle${changed ? ' is-changed' : ''}`}>
        <div className="cms-label-row">
          <label className="cms-toggle" htmlFor={id}>
            <input
              id={id}
              type="checkbox"
              role="switch"
              className="cms-toggle-input"
              checked={checked}
              onChange={(e) => onChange(e.target.checked)}
            />
            <span className="cms-switch" aria-hidden="true" />
            <span className="cms-toggle-text">
              <span className="cms-label">{field.label}</span>
              <span className={`cms-toggle-state${checked ? ' is-on' : ''}`}>{checked ? 'Látható' : 'Rejtve'}</span>
            </span>
          </label>
          {reset}
        </div>
        {field.help && <p className="cms-help">{field.help}</p>}
      </div>
    );
  }
  if (field.type === 'focus') {
    return (
      <div className={`cms-field${changed ? ' is-changed' : ''}`}>
        <div className="cms-label-row">
          <span className="cms-label" id={id}>
            {field.label}
          </span>
          {reset}
        </div>
        {field.help && <p className="cms-help">{field.help}</p>}
        <FocusPicker labelledBy={id} image={imageUrl || ''} value={String(value ?? field.default)} onChange={onChange} />
      </div>
    );
  }
  if (field.type === 'lines') return <LinesEditor id={id} field={field} value={(value as string[]) || []} onChange={onChange} reset={reset} />;
  if (field.type === 'items')
    return <ItemsEditor id={id} field={field} value={(value as Record<string, string>[]) || []} onChange={onChange} onPickImage={onPickImage} reset={reset} />;

  return (
    <div className={`cms-field${changed ? ' is-changed' : ''}`}>
      <div className="cms-label-row">
        <label className="cms-label" htmlFor={id}>
          {field.label}
        </label>
        {reset}
      </div>
      {field.help && <p className="cms-help">{field.help}</p>}
      {field.type === 'markdown' ? (
        <AutoTextarea id={id} value={String(value ?? '')} onChange={onChange} minRows={14} mono />
      ) : (
        <SimpleInput id={id} field={field} value={String(value ?? '')} onChange={onChange} onPickImage={onPickImage} />
      )}
    </div>
  );
}

/** Fókuszpont kiválasztása kattintással + kis előnézet telefon, tablet és asztali kivágásban. */
function FocusPicker({
  image,
  value,
  onChange,
  labelledBy
}: {
  image: string;
  value: string;
  onChange: (v: string) => void;
  labelledBy: string;
}) {
  const m = value.match(/^(\d+)% (\d+)%$/);
  const x = m ? Number(m[1]) : 50;
  const y = m ? Number(m[2]) : 50;
  const set = (nx: number, ny: number) =>
    onChange(`${Math.round(Math.min(100, Math.max(0, nx)))}% ${Math.round(Math.min(100, Math.max(0, ny)))}%`);
  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    set(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  };
  const key = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (d[e.key]) {
      e.preventDefault();
      set(x + d[e.key][0], y + d[e.key][1]);
    }
  };
  if (!image) return <p className="cms-help">Előbb válassz képet.</p>;
  return (
    <div className="cms-focus">
      <div
        className="cms-focus-stage"
        role="slider"
        tabIndex={0}
        aria-labelledby={labelledBy}
        aria-valuetext={`vízszintesen ${x}%, függőlegesen ${y}%`}
        onPointerDown={pick}
        onKeyDown={key}
      >
        <img src={image} alt="" draggable={false} />
        <span className="cms-focus-dot" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true" />
      </div>
      <div className="cms-focus-previews" aria-label="Kivágás előnézete">
        {[
          ['Telefon', 'phone'],
          ['Tablet', 'tablet'],
          ['Asztali', 'desktop']
        ].map(([label, cls]) => (
          <figure key={cls} className={`cms-focus-prev cms-focus-prev--${cls}`}>
            <div>
              <img src={image} alt="" style={{ objectPosition: value }} />
            </div>
            <figcaption>{label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

function SimpleInput({
  id,
  field,
  value,
  onChange,
  onPickImage
}: {
  id: string;
  field: SimpleField;
  value: string;
  onChange: (v: string) => void;
  onPickImage: (cb: (url: string) => void) => void;
}) {
  if (field.type === 'image') {
    return (
      <div className="cms-image">
        <div className="cms-image-thumb">{value ? <img src={value} alt="" /> : <span>Nincs kép</span>}</div>
        <div className="cms-image-side">
          <span className="cms-image-name" title={value}>
            {value ? decodeURIComponent(value.split('/').pop() || value) : '—'}
          </span>
          <button type="button" id={id} className="ff-btn ff-btn--sky ff-btn--small" onClick={() => onPickImage(onChange)}>
            Kép cseréje
          </button>
        </div>
      </div>
    );
  }
  if (field.type === 'area') return <AutoTextarea id={id} value={value} onChange={onChange} minRows={2} />;
  return <input id={id} className="ff-form-input cms-input" value={value} onChange={(e) => onChange(e.target.value)} />;
}

function AutoTextarea({
  id,
  value,
  onChange,
  minRows = 2,
  mono = false
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  minRows?: number;
  mono?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      id={id}
      className={`ff-form-input cms-textarea${mono ? ' cms-textarea--mono' : ''}`}
      rows={minRows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function move<T>(arr: T[], i: number, d: number): T[] {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function RowTools({ i, count, onMove, onRemove }: { i: number; count: number; onMove: (d: number) => void; onRemove?: () => void }) {
  return (
    <span className="cms-row-tools">
      <button type="button" onClick={() => onMove(-1)} disabled={i === 0} aria-label="Feljebb" title="Feljebb">
        ↑
      </button>
      <button type="button" onClick={() => onMove(1)} disabled={i === count - 1} aria-label="Lejjebb" title="Lejjebb">
        ↓
      </button>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label="Törlés" title="Törlés" className="cms-row-del">
          ✕
        </button>
      )}
    </span>
  );
}

function LinesEditor({
  id,
  field,
  value,
  onChange,
  reset
}: {
  id: string;
  field: LinesField;
  value: string[];
  onChange: (v: string[]) => void;
  reset: React.ReactNode;
}) {
  const label = field.itemLabel || 'Bekezdés';
  return (
    <fieldset className={`cms-field cms-group-field${same(value, field.default) ? '' : ' is-changed'}`}>
      <div className="cms-label-row">
        <legend className="cms-label">{field.label}</legend>
        {reset}
      </div>
      {field.help && <p className="cms-help">{field.help}</p>}
      {value.map((t, i) => (
        <div key={i} className="cms-row">
          <div className="cms-row-head">
            <span className="cms-row-num">
              {i + 1}. {label.toLowerCase()}
            </span>
            <RowTools
              i={i}
              count={value.length}
              onMove={(d) => onChange(move(value, i, d))}
              onRemove={() => onChange(value.filter((_, k) => k !== i))}
            />
          </div>
          <AutoTextarea id={i === 0 ? id : undefined} value={t} onChange={(v) => onChange(value.map((x, k) => (k === i ? v : x)))} />
        </div>
      ))}
      <button type="button" className="filter-chip cms-add" onClick={() => onChange([...value, ''])}>
        + Új {label.toLowerCase()}
      </button>
    </fieldset>
  );
}

function ItemsEditor({
  id,
  field,
  value,
  onChange,
  onPickImage,
  reset
}: {
  id: string;
  field: ItemsField;
  value: Record<string, string>[];
  onChange: (v: Record<string, string>[]) => void;
  onPickImage: (cb: (url: string) => void) => void;
  reset: React.ReactNode;
}) {
  const empty = () => Object.fromEntries(Object.keys(field.fields).map((k) => [k, '']));
  return (
    <fieldset className={`cms-field cms-group-field${same(value, field.default) ? '' : ' is-changed'}`}>
      <div className="cms-label-row">
        <legend className="cms-label">{field.label}</legend>
        {reset}
      </div>
      {field.help && <p className="cms-help">{field.help}</p>}
      {value.length === 0 && <p className="cms-help">Még nincs egy {field.itemLabel.toLowerCase()} sem.</p>}
      {value.map((row, i) => (
        <div key={i} className="cms-item">
          <div className="cms-row-head">
            <span className="cms-row-num">
              {i + 1}. {field.itemLabel.toLowerCase()}
            </span>
            {!field.fixed && (
              <RowTools
                i={i}
                count={value.length}
                onMove={(d) => onChange(move(value, i, d))}
                onRemove={() => onChange(value.filter((_, k) => k !== i))}
              />
            )}
          </div>
          {Object.entries(field.fields).map(([sk, sf]) => (
            <div key={sk} className="cms-subfield">
              <label className="cms-sublabel" htmlFor={`${id}-${i}-${sk}`}>
                {sf.label}
              </label>
              <SimpleInput
                id={`${id}-${i}-${sk}`}
                field={sf}
                value={row[sk] ?? ''}
                onChange={(v) => onChange(value.map((r, k) => (k === i ? { ...r, [sk]: v } : r)))}
                onPickImage={onPickImage}
              />
            </div>
          ))}
        </div>
      ))}
      {!field.fixed && (
        <button type="button" className="filter-chip cms-add" onClick={() => onChange([...value, empty()])}>
          + Új {field.itemLabel.toLowerCase()}
        </button>
      )}
    </fieldset>
  );
}
