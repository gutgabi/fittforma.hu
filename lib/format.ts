const TZ = 'Europe/Budapest';

export function formatHuf(amount: number | null | undefined): string {
  if (amount == null) return '';
  return new Intl.NumberFormat('hu-HU', { maximumFractionDigits: 0 }).format(amount) + ' Ft';
}

export function formatDate(value: string | Date): string {
  return new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, year: 'numeric', month: 'long', day: 'numeric' }).format(
    new Date(value)
  );
}

export function formatDateTime(value: string | Date): string {
  return new Intl.DateTimeFormat('hu-HU', {
    timeZone: TZ,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

export function formatTime(value: string | Date): string {
  return new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(new Date(value));
}

export function formatDayHeading(value: string | Date): string {
  return new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, month: 'long', day: 'numeric', weekday: 'long' }).format(
    new Date(value)
  );
}

export function monthKey(value: string | Date): string {
  return new Intl.DateTimeFormat('hu-HU', { timeZone: TZ, year: 'numeric', month: 'long' }).format(new Date(value));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** datetime-local mezőből (budapesti idő) ISO időbélyeg. */
export function budapestLocalToIso(local: string): string {
  // A böngésző "YYYY-MM-DDTHH:mm" értéket küld; a budapesti eltolást a dátumhoz számoljuk.
  const asUtc = new Date(local + ':00Z');
  const offsetMinutes = budapestOffsetMinutes(asUtc);
  return new Date(asUtc.getTime() - offsetMinutes * 60000).toISOString();
}

/** ISO időbélyegből datetime-local mező értéke (budapesti idő). */
export function isoToBudapestLocal(iso: string): string {
  const d = new Date(iso);
  const offset = budapestOffsetMinutes(d);
  return new Date(d.getTime() + offset * 60000).toISOString().slice(0, 16);
}

function budapestOffsetMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    timeZoneName: 'shortOffset'
  }).formatToParts(date);
  const name = parts.find((p) => p.type === 'timeZoneName')?.value || 'GMT+1';
  const m = name.match(/GMT([+-])(\d+)(?::(\d+))?/);
  if (!m) return 60;
  const sign = m[1] === '-' ? -1 : 1;
  return sign * (Number(m[2]) * 60 + Number(m[3] || 0));
}
