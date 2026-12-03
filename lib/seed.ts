// Bemutató tartalom: akkor használjuk, ha a Supabase még nincs beállítva.
// Ugyanez kerül az adatbázisba is a supabase/seed.sql fájllal.
import type { CoachingService, Plan, Program, Session, Testimonial, Video, VideoCategory } from '@/lib/types';
import { budapestLocalToIso } from '@/lib/format';
import { videoCategories } from '@/lib/videoCategories';

const img = (name: string) => `/assets/images/${name}`;

function p(partial: Partial<Program> & Pick<Program, 'slug' | 'pillar' | 'type' | 'title'>, sort: number): Program {
  return {
    id: `prog-${partial.slug}`,
    subtitle: null,
    description: null,
    image_url: null,
    price_huf: null,
    price_note: null,
    capacity: null,
    location: null,
    is_online: false,
    registration_open: true,
    is_published: true,
    sort,
    ...partial
  };
}

export const seedPrograms: Program[] = [
  // --- FittForma – Sport ---
  p({
    slug: 'alakformalo-torna-zakanyszek',
    pillar: 'sport',
    type: 'csoportos_torna',
    title: 'FittForma alakformáló torna',
    subtitle: 'Minden szerdán 18:00 órától',
    location: 'Zákányszék – Művelődési Ház',
    price_huf: 1500,
    price_note: 'alkalmanként',
    capacity: 40,
    image_url: img('fittforma-csoportos-card.jpg'),
    description:
      'Neked, Rólad, Érted szól. A csoportos edzéseken feltöltődsz, gondolataid megtisztulnak, derűssé válsz. Teljes testes alakformáló óra, amelyet kortól és edzettségi szinttől függetlenül bárki követhet.'
  }, 10),
  p({
    slug: 'alakformalo-torna-bordany',
    pillar: 'sport',
    type: 'csoportos_torna',
    title: 'FittForma alakformáló torna',
    subtitle: 'Minden csütörtökön 18:00 órától',
    location: 'Bordány – Faluház',
    price_huf: 1500,
    price_note: 'alkalmanként',
    capacity: 40,
    image_url: img('fittforma-csoportos-card.jpg'),
    description:
      'Neked, Rólad, Érted szól. Feszesítő, tónusfokozó alakformáló óra jó hangulatban, támogató közösségben.'
  }, 11),
  p({
    slug: 'fitt-forma-live-torna',
    pillar: 'sport',
    type: 'online_torna',
    title: 'Fitt Forma LIVE torna',
    subtitle: 'Heti 2 élő edzés · zárt Facebook-csoport',
    is_online: true,
    location: 'Online, zárt Facebook-csoport',
    price_huf: 15000,
    price_note: 'havi tagság, a Videótárral együtt',
    image_url: img('fittforma-online-card.jpg'),
    registration_open: false,
    description:
      'Heti 2 élő edzés a „Gut Gabi ONLINE Fitt Forma LIVE” zárt Facebook-csoportban, és korlátlan visszanézés a FittForma Videótárban. A havi tagsággal mindkettő elérhető.'
  }, 20),
  p({
    slug: 'gut-gabi-sportegyesulet',
    pillar: 'sport',
    type: 'sportegyesulet',
    title: 'Gut Gabi Sportegyesület (GGSE)',
    subtitle: 'Közösség, sport és élmények',
    image_url: img('gabi-kozosseg.jpg'),
    description:
      'A 2020-ban alapított egyesület célja a rendszeres sportolás szokássá alakítása, a prevenció és az összetartó közösségépítés a Homokhátságon. Egyesületi tagként VIP rendezvényeken, közösségi és pályázati sportprogramokon is részt vehetsz.'
  }, 30),
  p({
    slug: 'fitt-forma-taborok',
    pillar: 'sport',
    type: 'tabor',
    title: 'Fitt Forma Táborok',
    subtitle: 'Testi-lelki feltöltődés közösségben',
    image_url: img('ff-event-taborok.jpg'),
    description:
      'Napi több alkalmas alakformáló tornák csodálatos környezetben, stretching és regenerálás, motivációs és életmód-tanácsadás, önfejlesztés, fergeteges esti közösségi programok.'
  }, 40),
  p({
    slug: 'aerobik-maraton',
    pillar: 'sport',
    type: 'esemeny',
    title: 'Aerobik Maraton & Éjszakai Torna',
    subtitle: 'Többórás közös mozgásélmény',
    image_url: img('ff-event-suncity.jpg'),
    description: 'Fergeteges hangulatú, többórás közös mozgásélmény élő zenével, meglepetés fellépőkkel és tombolával.'
  }, 50),
  p({
    slug: 'fittforma-tanyatorna',
    pillar: 'sport',
    type: 'esemeny',
    title: 'FittForma TanyaTorna',
    subtitle: 'Ásotthalom · szabadtéri családi sportnap',
    location: 'Ásotthalom',
    image_url: img('gabi-workout-2.jpg'),
    description: 'Hagyománnyá vált szabadtéri családi és sportrendezvény a Gut Gabi Sportegyesület szervezésében.'
  }, 51),
  p({
    slug: 'evzaro-gala',
    pillar: 'sport',
    type: 'esemeny',
    title: 'Évzáró Aerobik Party & Díjátadó Gála',
    subtitle: 'December',
    image_url: img('ff-event-9t7a0016.jpg'),
    description: 'Közös ünneplés, elismerések átadása és évzáró aerobik party DJ-vel.'
  }, 52)
];

const weekly: { slug: string; weekday: number; time: string; minutes: number }[] = [
  { slug: 'alakformalo-torna-zakanyszek', weekday: 3, time: '18:00', minutes: 60 },
  { slug: 'alakformalo-torna-bordany', weekday: 4, time: '18:00', minutes: 60 },
  { slug: 'fitt-forma-live-torna', weekday: 3, time: '17:30', minutes: 60 },
  { slug: 'fitt-forma-live-torna', weekday: 5, time: '17:30', minutes: 60 }
];

/** A heti órarendből a következő hetek alkalmai (bemutató módhoz). */
export function seedSessions(weeks = 6): Session[] {
  const out: Session[] = [];
  const today = new Date();
  for (let d = 0; d < weeks * 7; d++) {
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + d));
    const weekday = day.getUTCDay();
    for (const w of weekly) {
      if (w.weekday !== weekday) continue;
      const program = seedPrograms.find((x) => x.slug === w.slug)!;
      const startIso = budapestLocalToIso(`${day.toISOString().slice(0, 10)}T${w.time}`);
      out.push({
        id: `sess-${w.slug}-${day.toISOString().slice(0, 10)}`,
        program_id: program.id,
        starts_at: startIso,
        ends_at: new Date(new Date(startIso).getTime() + w.minutes * 60000).toISOString(),
        location: program.location,
        capacity: program.capacity,
        is_cancelled: false,
        notes: null,
        program,
        confirmed_count: 0
      });
    }
  }
  return out.filter((s) => new Date(s.starts_at) > new Date()).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

export const seedPlans: Plan[] = [
  {
    id: 'plan-havi',
    slug: 'havi-tagsag',
    name: 'Havi tagság',
    description: 'Heti 2 élő edzés a zárt Facebook-csoportban és korlátlan Videótár.',
    price_huf: 15000,
    interval: 'month',
    includes_videos: true,
    includes_live: true,
    is_active: true
  }
];

export const seedCoachingServices: CoachingService[] = [
  {
    id: 'svc-egyeni',
    slug: 'egyeni-coaching',
    title: 'Egyéni coaching alkalom',
    description: 'Személyes, egyéni beszélgetés a céljaidról, elakadásaidról és a következő lépéseidről.',
    duration_min: 60,
    price_huf: null,
    online_available: true,
    in_person_available: true,
    is_active: true
  }
];

export const seedTestimonials: Testimonial[] = [
  {
    id: 't1',
    author: 'Farkasné Bózsó Anita',
    location: 'Ásotthalom',
    quote:
      '2018 őszén Ásotthalmon találkoztam Gabival először. Attól kezdve rendszeresen járok a tornáira. Nem sok idő kellett, hogy megváltozzon az életem, fontos lett számomra a mozgás.'
  },
  {
    id: 't2',
    author: 'Masáné Engi Erika',
    location: 'Mórahalom & Online',
    quote:
      'Imádtam a szombati tornákat Mórahalmon és most az online tornákat is annyira várom, mint kislány koromban az estimesét. Testileg, lelkileg és mentálisan is feltölt.'
  },
  {
    id: 't3',
    author: 'Sánta Gizella',
    location: 'FittForma Közösség',
    quote:
      'Mit jelent Gut Gabi? Nekem mindent… Önmagamra találást, hitet magamban, a „meg tudtam csinálni” felszabadító, jó érzését.'
  },
  {
    id: 't4',
    author: 'Németh Zsófia',
    location: 'Ásotthalom & Zákányszék',
    quote:
      'Azóta nagyon ritkán hagyok ki tornákat, mert olyan jó közösség jött össze, ami eleve építő hatású számomra. Gabi folyamatosan mosolyog, motivál, biztat, támogat.'
  },
  {
    id: 't5',
    author: 'Makra Éva',
    location: 'Zákányszék',
    quote:
      'Amit kapunk Gabitól fantasztikus a testünknek, és ugyanúgy a lelkünknek. Ki tudunk lépni a komfortzónánkból, feszegetjük a határainkat.'
  }
];

export const seedCategories: VideoCategory[] = videoCategories;

// A videótár még üres: a videókat az adminban, a Bunny Stream azonosítóval lehet felvinni.
export const seedVideos: Video[] = [];

// Bemutató mód (adatbázis nélkül): minta-csempék, hogy a tagi felület megtekinthető legyen.
// Ezek nem valódi videók; éles oldalon (Supabase-szel) nem jelennek meg.
const demo = (id: string, cat: string, title: string, min: number, level: string, image: string, pos: string): Video => ({
  id,
  title,
  category_id: cat,
  duration_min: min,
  level,
  equipment: 'Polifoam matrac',
  recorded_at: null,
  bunny_video_id: null,
  thumbnail_url: `/assets/images/${image}`,
  thumb_position: pos,
  short_desc: 'Minta-csempe a felület bemutatásához.',
  description: 'Bemutató mód: ide kerül majd az edzés rövid leírása, a szükséges eszközök és a fejezetek listája.',
  chapters: [
    { time: '00:00', label: 'Bemelegítés' },
    { time: '08:00', label: 'Fő rész' },
    { time: `${Math.max(10, min - 6)}:00`, label: 'Levezetés és nyújtás' }
  ],
  is_published: true,
  is_featured: false
});

export const demoVideos: Video[] = [
  demo('minta-1', 'cat-alakformalo', 'Minta edzés · Alakformáló', 45, 'Középhaladó', 'hero-gabi-1.jpg', '22% 25%'),
  demo('minta-2', 'cat-kardio', 'Minta edzés · Kardio', 35, 'Minden szint', 'hero-gabi-2.jpg', '72% 20%'),
  demo('minta-3', 'cat-mini', 'Minta edzés · Mini', 25, 'Kezdő', 'gabi-workout-1.jpg', 'center 55%'),
  demo('minta-4', 'cat-stretching', 'Minta edzés · Stretching', 30, 'Minden szint', 'gabi-bemutatkozas.jpg', 'center 30%'),
  demo('minta-5', 'cat-tabata', 'Minta edzés · Tabata', 20, 'Minden szint', 'gabi-workout-2.jpg', 'center 30%'),
  demo('minta-6', 'cat-alakformalo', 'Minta edzés · Alakformáló 60', 60, 'Haladó', 'ff-online-3.jpg', 'center 40%')
];
