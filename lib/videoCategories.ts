// A Videótár kategóriái és a Bunny Stream videók automatikus besorolása.
// Tiszta, szerver- és kliensoldalon is használható logika (nincs benne titkos adat).
import type { VideoCategory } from '@/lib/types';

/** A felületen megjelenő 6 kategória, a megadott sorrendben. */
export const videoCategories: VideoCategory[] = [
  { id: 'cat-alakformalo', slug: 'alakformalo', name: 'Alakformáló', description: 'Teljes testes alakformáló és tónusfokozó órák.', accent: 'lime', sort: 1 },
  { id: 'cat-kardio', slug: 'kardio', name: 'Kardio', description: 'Pulzusemelő, aerob, intenzív edzések.', accent: 'turquoise', sort: 2 },
  { id: 'cat-mini', slug: 'mini', name: 'Mini', description: 'Rövidebb, mini edzések.', accent: 'lime', sort: 3 },
  { id: 'cat-stretching', slug: 'stretching', name: 'Stretching', description: 'Nyújtás, stretching és mobilitás.', accent: 'turquoise', sort: 4 },
  { id: 'cat-step', slug: 'step', name: 'Step', description: 'Step és step aerobik edzések.', accent: 'lime', sort: 5 },
  { id: 'cat-tabata', slug: 'tabata', name: 'Tabata', description: 'Tabata és intervallumos edzések.', accent: 'turquoise', sort: 6 },
  { id: 'cat-fittforma-klub', slug: 'fittforma-klub', name: 'Fittforma klub', description: 'A Fittforma klub edzései.', accent: 'lime', sort: 7 },
  { id: 'cat-motivacio', slug: 'motivacio', name: 'Motiváció', description: 'Motivációs gondolatok.', accent: 'turquoise', sort: 8 },
  { id: 'cat-receptek', slug: 'receptek', name: 'Receptek', description: 'FittForma receptek.', accent: 'lime', sort: 9 }
];

/**
 * A Videótár három fő része. Belépés után ezek közül választ a tag, utána jelennek meg a videók.
 * Egy rész a felsorolt kategóriák (Bunny-gyűjtemények) videóit mutatja.
 */
export interface VideoSection {
  id: string;
  name: string;
  description: string;
  categoryIds: string[];
  fallbackImage: string;
}

export const videoSections: VideoSection[] = [
  {
    id: 'mozgas',
    name: 'Mozgás',
    description: 'Alakformáló, Tabata, Stretching, Step, Kardio és Mini edzések.',
    categoryIds: ['cat-alakformalo', 'cat-tabata', 'cat-stretching', 'cat-step', 'cat-kardio', 'cat-mini'],
    fallbackImage: '/assets/images/showcase-gabi-pasztell.jpg'
  },
  {
    id: 'motivacio',
    name: 'Motiváció',
    description: 'Rövid motivációs gondolatok, hogy legyen erőd elindulni.',
    categoryIds: ['cat-motivacio'],
    fallbackImage: '/assets/images/gabi-kuldetes.jpg'
  },
  {
    id: 'receptek',
    name: 'Receptek',
    description: 'Egyszerű, finom FittForma receptek a mindennapokra.',
    categoryIds: ['cat-receptek'],
    fallbackImage: '/assets/images/gabi-ki-vagyok.jpg'
  }
];

/** Melyik részbe tartozik egy kategória (vagy null, ha egyikbe sem). */
export function sectionOfCategory(categoryId: string | null): VideoSection | null {
  return videoSections.find((s) => categoryId && s.categoryIds.includes(categoryId)) || null;
}

/** Azok a videók, amelyek kategóriája nem állapítható meg biztosan. */
export const UNCATEGORIZED_ID = 'cat-egyeb';
export const uncategorizedCategory: VideoCategory = {
  id: UNCATEGORIZED_ID,
  slug: 'egyeb',
  name: 'Egyéb',
  description: 'Még nem besorolt edzések.',
  accent: 'lime',
  sort: 99
};

/** Kisbetű, ékezetek és írásjelek nélkül, hogy a „Fitt-forma”, „fitt forma”, „FittForma” egyformán illeszkedjen. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[_\-.]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Kulcsszavak kategóriánként, a vizsgálat sorrendjében. A specifikusabb kategóriák
 * (Tabata, Step, Stretching, Mini, Kardio) előbb jönnek, mint az általános Alakformáló.
 */
const rules: { slug: string; patterns: RegExp[] }[] = [
  { slug: 'fittforma-klub', patterns: [/\bfitt? ?forma klub/, /\bklub\b/] },
  { slug: 'motivacio', patterns: [/motivac/] },
  { slug: 'receptek', patterns: [/recept/] },
  { slug: 'tabata', patterns: [/\btabata/, /\binterval/, /\bintervall/, /\bhiit\b/] },
  { slug: 'step', patterns: [/\bstep/, /\blepcs/] },
  { slug: 'stretching', patterns: [/nyujt/, /stretch/, /strech/, /meditac/, /mobilit/, /\bjoga\b/, /\byoga\b/, /\bgerinc/, /\blevezet/] },
  { slug: 'mini', patterns: [/\bmini\b/, /\bmini /, /expressz/, /\brovid/] },
  { slug: 'kardio', patterns: [/kardi/, /\bcardio/, /\baerob/, /zsireget/, /pulzus/] },
  // A „FittForma” szó önmagában NEM jelent alakformáló edzést (receptek, motiváció címében is szerepel).
  { slug: 'alakformalo', patterns: [/alakform/, /alaklform/] }
];

const bySlug = new Map(videoCategories.map((c) => [c.slug, c]));

/** Ha a Bunny gyűjtemény (collection) neve pontosan egy kategória neve, az elsőbbséget kap. */
function exactCollectionMatch(collectionName: string | null): VideoCategory | null {
  if (!collectionName) return null;
  const n = normalize(collectionName);
  return videoCategories.find((c) => normalize(c.name) === n || c.slug === n) || null;
}

function keywordMatch(text: string): VideoCategory | null {
  const n = normalize(text);
  if (!n) return null;
  for (const r of rules) {
    if (r.patterns.some((p) => p.test(n))) return bySlug.get(r.slug) || null;
  }
  return null;
}

/**
 * Egy videó kategóriája a Bunny Stream gyűjteménye (collection) alapján – ez az egyetlen forrás:
 * 1. a gyűjtemény neve pontosan egy kategória (pl. „Kardio”, „tabata”);
 * 2. a gyűjtemény neve tartalmazza a kategória kulcsszavát (pl. „Alakformáló torna” → Alakformáló,
 *    „streching” → Stretching);
 * 3. ha a gyűjtemény neve semmire nem illik, a videó címe dönt.
 * Gyűjtemény nélküli videó az „Egyéb” kategóriába kerül (UNCATEGORIZED_ID).
 */
export function categorizeVideo(input: { title: string; collectionName: string | null; lengthSeconds: number }): string {
  // A cím alapján egyértelműen nem edzés (recept, motiváció) – ez sosem kerülhet a Mozgás részbe.
  const nonWorkout = nonWorkoutByTitle(input.title);
  if (!input.collectionName) return nonWorkout ? nonWorkout.id : UNCATEGORIZED_ID;
  const exact = exactCollectionMatch(input.collectionName);
  const byCollection = exact || keywordMatch(input.collectionName);
  if (byCollection) {
    if (nonWorkout && isWorkoutCategory(byCollection.id)) return nonWorkout.id;
    return byCollection.id;
  }
  // A gyűjtemény neve semmire nem illik: cím alapján csak receptbe vagy motivációba sorolunk,
  // edzéskategóriába soha (így egy rosszul elnevezett gyűjtemény nem keveredhet az edzések közé).
  return nonWorkout ? nonWorkout.id : UNCATEGORIZED_ID;
}

/** Edzéskategória-e (a Mozgás rész valamelyik kategóriája). */
export function isWorkoutCategory(categoryId: string): boolean {
  return videoSections.find((s) => s.id === 'mozgas')?.categoryIds.includes(categoryId) ?? false;
}

/** Cím alapján recept vagy motiváció, ha egyértelmű; különben null. */
function nonWorkoutByTitle(title: string): VideoCategory | null {
  const n = normalize(title);
  if (/motivac/.test(n)) return bySlug.get('motivacio') || null;
  if (/recept/.test(n)) return bySlug.get('receptek') || null;
  return null;
}

/** Fájlnévből olvasható cím: kiterjesztés és felesleges pontok nélkül, nagy kezdőbetűvel. */
export function cleanVideoTitle(raw: string): string {
  let t = (raw || '').replace(/\.(mp4|mov|m4v|avi|mkv|webm|wmv)$/i, '');
  t = t.replace(/\.{2,}/g, '.').replace(/\s+/g, ' ').trim();
  t = t.replace(/\bkrt\b/gi, 'KRT');
  return t ? t.charAt(0).toLocaleUpperCase('hu-HU') + t.slice(1) : 'Edzésvideó';
}
