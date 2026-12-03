import Link from 'next/link';
import { formatDayHeading, formatHuf, formatTime } from '@/lib/format';
import { programTypeLabels, type Session } from '@/lib/types';

/** Napokra bontott alkalomlista jelentkezés gombbal. */
export function SessionList({ sessions, showProgram = true }: { sessions: Session[]; showProgram?: boolean }) {
  if (!sessions.length) return <p className="empty">Jelenleg nincs meghirdetett időpont.</p>;
  const groups: { day: string; items: Session[] }[] = [];
  for (const s of sessions) {
    const day = formatDayHeading(s.starts_at);
    const last = groups.at(-1);
    if (last && last.day === day) last.items.push(s);
    else groups.push({ day, items: [s] });
  }
  return (
    <div>
      {groups.map((g) => (
        <div key={g.day}>
          <p className="session-day">{g.day}</p>
          <ul className="session-list">
            {g.items.map((s) => {
              const p = s.program;
              const cap = s.capacity ?? p?.capacity ?? null;
              const full = cap != null && (s.confirmed_count ?? 0) >= cap;
              const online = p?.type === 'online_torna';
              return (
                <li key={s.id} className="session-row">
                  <span className="session-time">{formatTime(s.starts_at)}</span>
                  <div>
                    {showProgram && p && (
                      <p className="session-title">
                        <span className={`pill pill--${p.pillar}`}>{programTypeLabels[p.type]}</span>
                        {p.title}
                      </p>
                    )}
                    <p className="session-meta">
                      {s.location || p?.location}
                      {p?.price_huf != null && !online ? ` · ${formatHuf(p.price_huf)}` : ''}
                      {cap != null && !full ? ` · ${Math.max(0, cap - (s.confirmed_count ?? 0))} szabad hely` : ''}
                    </p>
                  </div>
                  <div>
                    {online ? (
                      <Link href="/tagsag" className="ff-btn ff-btn--outline-dark ff-btn--small">
                        Tagsággal
                      </Link>
                    ) : full ? (
                      <span className="pill pill--warn">Megtelt</span>
                    ) : p?.registration_open ? (
                      <Link href={`/jelentkezes/kosar?alkalmak=${s.id}`} className="ff-btn ff-btn--lime ff-btn--small">
                        Jelentkezem
                      </Link>
                    ) : (
                      <Link href={`/program/${p?.slug}`} className="link-arrow">
                        Részletek
                      </Link>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
