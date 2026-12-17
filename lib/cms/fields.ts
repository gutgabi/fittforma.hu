/**
 * A weboldal szerkeszthető szekcióinak mezőtípusai.
 * Ez a fájl a böngészőben (admin szerkesztő) és a szerveren (oldalak) is fut, ezért nincs benne szerveroldali kód.
 */

export type TextField = { type: 'text'; label: string; default: string; help?: string };
/** Többsoros szöveg. rich: a **félkövér** és a [link szövege](/cim) jelölés is használható benne. */
export type AreaField = { type: 'area'; label: string; default: string; help?: string; rich?: boolean };
export type ImageField = { type: 'image'; label: string; default: string; help?: string };
/** Bekezdések / listaelemek listája (hozzáadható, törölhető). */
export type LinesField = { type: 'lines'; label: string; default: string[]; help?: string; itemLabel?: string; rich?: boolean };
/** Hosszabb, tagolt szöveg (jogi oldalak): ## címsor, - listaelem, **félkövér**, [link](/cim). */
export type MarkdownField = { type: 'markdown'; label: string; default: string; help?: string };
/** Ki-be kapcsolható beállítás (pl. egy szekció megjelenítése vagy elrejtése). */
export type ToggleField = { type: 'toggle'; label: string; default: boolean; help?: string };
/**
 * Fókuszpont egy képhez („x% y%”): telefonon és tableten a kép úgy vágódik, hogy ez a pont maradjon látható.
 * image: annak a képmezőnek a kulcsa ugyanebben a szekcióban, amelyre vonatkozik.
 */
export type FocusField = { type: 'focus'; label: string; default: string; image: string; help?: string };

export type SimpleField = TextField | AreaField | ImageField;
/** Ismétlődő elemek (kártyák, vélemények). fixed: a darabszám nem változtatható (pl. mert mindegyikhez saját link tartozik). */
export type ItemsField<S extends Record<string, SimpleField> = Record<string, SimpleField>> = {
  type: 'items';
  label: string;
  itemLabel: string;
  fields: S;
  default: { [K in keyof S]: string }[];
  fixed?: boolean;
  help?: string;
};

export type Field = SimpleField | LinesField | MarkdownField | ItemsField | ToggleField | FocusField;

export type FieldValue<F> = F extends ToggleField
  ? boolean
  : F extends LinesField
    ? string[]
    : F extends ItemsField<infer S>
      ? { [K in keyof S]: string }[]
      : string;

export interface SectionDef<F extends Record<string, Field> = Record<string, Field>> {
  id: string;
  page: string;
  title: string;
  /** a szekció HTML-azonosítója az oldalon (az előnézet ide görget) */
  anchor: string;
  description?: string;
  fields: F;
}

export type SectionValues<S extends SectionDef> = { [K in keyof S['fields']]: FieldValue<S['fields'][K]> };

/* Rövid készítő függvények a séma leírásához */
export const text = (label: string, d: string, help?: string): TextField => ({ type: 'text', label, default: d, help });
export const area = (label: string, d: string, help?: string): AreaField => ({ type: 'area', label, default: d, help });
export const rich = (label: string, d: string, help?: string): AreaField => ({ type: 'area', label, default: d, help, rich: true });
export const image = (label: string, d: string, help?: string): ImageField => ({ type: 'image', label, default: d, help });
export const lines = (label: string, d: string[], itemLabel = 'Bekezdés', help?: string): LinesField => ({
  type: 'lines',
  label,
  default: d,
  itemLabel,
  help
});
export const markdown = (label: string, d: string, help?: string): MarkdownField => ({ type: 'markdown', label, default: d, help });
export const toggle = (label: string, d: boolean, help?: string): ToggleField => ({ type: 'toggle', label, default: d, help });
export const focus = (imageKey: string, d: string, label = 'Fókuszpont (telefonos kivágás)'): FocusField => ({
  type: 'focus',
  label,
  default: d,
  image: imageKey,
  help: 'Kattints a képen arra a pontra, aminek mindig látszania kell (pl. Gabi arca). Telefonon és tableten a kép e pont körül vágódik.'
});
/** „x% y%” formátum ellenőrzése és egységesítése; érvénytelen értéknél undefined. */
export function cleanFocus(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const m = v.trim().match(/^(\d{1,3}(?:\.\d+)?)%\s+(\d{1,3}(?:\.\d+)?)%$/);
  if (!m) return undefined;
  const c = (n: string) => Math.min(100, Math.max(0, Math.round(Number(n))));
  return `${c(m[1])}% ${c(m[2])}%`;
}
export function items<S extends Record<string, SimpleField>>(
  label: string,
  itemLabel: string,
  fields: S,
  d: { [K in keyof S]: string }[],
  opts: { fixed?: boolean; help?: string } = {}
): ItemsField<S> {
  return { type: 'items', label, itemLabel, fields, default: d, ...opts };
}

export function defineSection<F extends Record<string, Field>>(def: SectionDef<F>): SectionDef<F> {
  return def;
}

/** Az alapértékek (a weboldal eredeti tartalma). */
export function defaultsOf(def: SectionDef): Record<string, unknown> {
  return Object.fromEntries(Object.entries(def.fields).map(([k, f]) => [k, f.default]));
}

const MAX_TEXT = 20000;
const MAX_ITEMS = 60;

function cleanString(v: unknown, f: SimpleField | MarkdownField): string | undefined {
  if (typeof v !== 'string') return undefined;
  const s = v.slice(0, MAX_TEXT);
  if (f.type === 'image') {
    const t = s.trim();
    // csak a saját képek (/assets, /media) vagy https címek
    if (!(t.startsWith('/') && !t.startsWith('//')) && !/^https:\/\//.test(t)) return undefined;
    return t;
  }
  return s;
}

/**
 * Egy szekció beküldött értékeiből csak az érvényes, az alapértéktől eltérő mezőket tartja meg.
 * Az eredmény kerül az adatbázisba (felülírások).
 */
export function sanitizeOverrides(def: SectionDef, input: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!input || typeof input !== 'object') return out;
  const src = input as Record<string, unknown>;
  for (const [key, f] of Object.entries(def.fields)) {
    if (!(key in src)) continue;
    const v = src[key];
    let clean: unknown;
    if (f.type === 'toggle') {
      if (typeof v !== 'boolean') continue;
      clean = v;
    } else if (f.type === 'focus') {
      clean = cleanFocus(v);
      if (clean === undefined) continue;
    } else if (f.type === 'lines') {
      if (!Array.isArray(v)) continue;
      clean = v.slice(0, MAX_ITEMS).map((x) => (typeof x === 'string' ? x.slice(0, MAX_TEXT) : '')).filter((x) => x.trim() !== '');
    } else if (f.type === 'items') {
      if (!Array.isArray(v)) continue;
      let arr = v.slice(0, MAX_ITEMS).map((row) => {
        const r = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
        return Object.fromEntries(
          Object.entries(f.fields).map(([sk, sf]) => [sk, cleanString(r[sk], sf) ?? (sf.type === 'image' ? '' : '')])
        );
      });
      if (f.fixed) {
        // a darabszám nem változhat
        arr = f.default.map((d, i) => arr[i] ?? d);
      }
      clean = arr;
    } else {
      clean = cleanString(v, f);
      if (clean === undefined) continue;
    }
    if (JSON.stringify(clean) !== JSON.stringify(f.default)) out[key] = clean;
  }
  return out;
}

/** Alapértékek + felülírások összefésülése. */
export function mergeValues<S extends SectionDef>(def: S, overrides?: Record<string, unknown> | null): SectionValues<S> {
  const out: Record<string, unknown> = {};
  for (const [key, f] of Object.entries(def.fields)) {
    const o = overrides?.[key];
    if (o === undefined || o === null) out[key] = f.default;
    else if (f.type === 'toggle') out[key] = typeof o === 'boolean' ? o : f.default;
    else if (f.type === 'focus') out[key] = cleanFocus(o) ?? f.default;
    else if (f.type === 'items' && Array.isArray(o)) {
      // a régi mentésekből hiányzó almezőket az alapértékkel pótoljuk
      out[key] = (o as Record<string, string>[]).map((row, i) => {
        const base = (f.default[i] || Object.fromEntries(Object.keys(f.fields).map((k) => [k, '']))) as Record<string, string>;
        return { ...base, ...row };
      });
    } else out[key] = o;
  }
  return out as SectionValues<S>;
}
