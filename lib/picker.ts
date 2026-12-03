// Az időpontválasztó egyszerű, előre formázott adatai (a dátumokat a szerveren,
// budapesti idő szerint formázzuk, így a böngésző időzónája nem számít).
import { formatHuf } from '@/lib/format';
import { programTypeLabels, type Session } from '@/lib/types';

const TZ = 'Europe/Budapest';

export interface PickerItem {
  id: string;
  programSlug: string;
  title: string;
  typeLabel: string;
  pillar: 'sport' | 'coaching';
  location: string;
  weekKey: string;
  weekLabel: string;
  dayKey: string;
  dayLabel: string;
  time: string;
  endTime: string | null;
  priceHuf: number | null;
  priceLabel: string;
  spotsLeft: number | null;
  /** select: kijelölhető · membership: tagsággal érhető el · full: megtelt · closed: nem lehet jelentkezni */
  mode: 'select' | 'membership' | 'full' | 'closed';
}

function ymd(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function mondayOf(dateStr: string): Date {
  const d = new Date(dateStr + 'T12:00:00Z');
  const dow = (d.getUTCDay() + 6) % 7; // hétfő = 0
  d.setUTCDate(d.getUTCDate() - dow);
  return d;
}

const shortDate = (d: Date) => new Intl.DateTimeFormat('hu-HU', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(d);

function weekLabel(monday: Date, todayMonday: Date): string {
  const diff = Math.round((monday.getTime() - todayMonday.getTime()) / (7 * 86400000));
  if (diff === 0) return 'Ez a hét';
  if (diff === 1) return 'Jövő hét';
  const sunday = new Date(monday);
  sunday.setUTCDate(sunday.getUTCDate() + 6);
  return `${shortDate(monday)} – ${shortDate(sunday)}`;
}

export function toPickerItems(sessions: Session[]): PickerItem[] {
  const todayMonday = mondayOf(ymd(new Date()));
  const timeFmt = new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const dayFmt = new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, month: 'long', day: 'numeric', weekday: 'long' });

  return sessions
    .filter((s) => s.program)
    .map((s) => {
      const p = s.program!;
      const start = new Date(s.starts_at);
      const day = ymd(start);
      const monday = mondayOf(day);
      const cap = s.capacity ?? p.capacity;
      const left = cap != null ? Math.max(0, cap - (s.confirmed_count ?? 0)) : null;
      const mode: PickerItem['mode'] =
        p.type === 'online_torna' ? 'membership' : !p.registration_open ? 'closed' : left === 0 ? 'full' : 'select';
      return {
        id: s.id,
        programSlug: p.slug,
        title: p.title,
        typeLabel: programTypeLabels[p.type],
        pillar: p.pillar,
        location: s.location || p.location || '',
        weekKey: monday.toISOString().slice(0, 10),
        weekLabel: weekLabel(monday, todayMonday),
        dayKey: day,
        dayLabel: dayFmt.format(start),
        time: timeFmt.format(start),
        endTime: s.ends_at ? timeFmt.format(new Date(s.ends_at)) : null,
        priceHuf: p.price_huf,
        priceLabel: p.type === 'online_torna' ? 'tagsággal' : p.price_huf != null ? formatHuf(p.price_huf) : 'díjmentes',
        spotsLeft: left,
        mode
      };
    });
}
