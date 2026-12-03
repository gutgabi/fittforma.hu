'use client';

import { useMemo, useState, useTransition } from 'react';
import type { PublicMember } from '@/lib/members';
import {
  addMember,
  extendAccess,
  removeMember,
  saveMemberDetails,
  setAccess,
  setAccessBulk,
  setBlocked,
  setMemberPassword,
  type AdminResult
} from './actions';

type Status = 'pending' | 'active' | 'expiring' | 'expired' | 'blocked';
type Filter = 'all' | 'pending' | 'access' | 'expired' | 'blocked';

const statusLabel: Record<Status, string> = {
  pending: 'Engedélyre vár',
  active: 'Hozzáfér',
  expiring: 'Hamarosan lejár',
  expired: 'Lejárt',
  blocked: 'Letiltva'
};

const filters: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Mind' },
  { id: 'pending', label: 'Engedélyre vár' },
  { id: 'access', label: 'Hozzáfér' },
  { id: 'expired', label: 'Lejárt' },
  { id: 'blocked', label: 'Letiltva' }
];

function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function statusOf(m: PublicMember, today: string): Status {
  if (m.blocked) return 'blocked';
  if (!m.videoAccess) return 'pending';
  if (m.accessUntil && m.accessUntil < today) return 'expired';
  if (m.accessUntil && m.accessUntil <= addDays(today, 7)) return 'expiring';
  return 'active';
}

const hasAccess = (s: Status) => s === 'active' || s === 'expiring';

function matchesFilter(s: Status, f: Filter) {
  if (f === 'all') return true;
  if (f === 'access') return hasAccess(s);
  return s === f;
}

const huDate = (iso?: string | null) => (iso ? `${iso.slice(0, 10).replaceAll('-', '. ')}.` : '–');

function randomPassword() {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const arr = new Uint32Array(10);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join('');
}

export function AdminDashboard({
  members,
  today,
  persistent,
  loadError
}: {
  members: PublicMember[];
  today: string;
  persistent: boolean;
  loadError: string;
}) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<AdminResult>({});
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const run = (fn: () => Promise<AdminResult>) =>
    start(async () => {
      const r = await fn();
      setMsg(r);
    });

  const counts = useMemo(() => {
    const c = { all: members.length, pending: 0, access: 0, expired: 0, blocked: 0 };
    for (const m of members) {
      const s = statusOf(m, today);
      if (s === 'pending') c.pending++;
      if (hasAccess(s)) c.access++;
      if (s === 'expired') c.expired++;
      if (s === 'blocked') c.blocked++;
    }
    return c;
  }, [members, today]);

  const needle = q.trim().toLowerCase();
  const list = members.filter((m) => {
    const okFilter = matchesFilter(statusOf(m, today), filter);
    const okSearch = !needle || `${m.name} ${m.email} ${m.phone || ''} ${m.note || ''}`.toLowerCase().includes(needle);
    return okFilter && okSearch;
  });

  const selectedIds = [...selected].filter((id) => members.some((m) => m.id === id));
  const allVisibleSelected = list.length > 0 && list.every((m) => selected.has(m.id));

  const toggleSelect = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const toggleAllVisible = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (allVisibleSelected) list.forEach((m) => next.delete(m.id));
      else list.forEach((m) => next.add(m.id));
      return next;
    });

  const bulk = (access: boolean) =>
    run(async () => {
      const r = await setAccessBulk(selectedIds, access);
      if (r.ok) setSelected(new Set());
      return r;
    });

  return (
    <div className="fadm">
      <div className="fadm-head">
        <div>
          <h1 className="ff-section-title" style={{ fontSize: 42, marginBottom: 6 }}>Regisztrált felhasználók</h1>
          <p className="session-meta">
            Itt látod mindenkit, aki regisztrált a weboldalon. A <strong>Videótár</strong> kapcsolóval adhatsz vagy vehetsz el
            hozzáférést: amíg nincs engedély, a Videótárban egyetlen videó sem látszik, csak egy lakat.
          </p>
        </div>
        <button type="button" className="ff-btn ff-btn--lime" onClick={() => setShowAdd((v) => !v)}>
          {showAdd ? 'Mégse' : '+ Új felhasználó'}
        </button>
      </div>

      {loadError && <div className="notice notice--warn" role="alert">{loadError}</div>}
      {!persistent && !loadError && (
        <div className="notice notice--warn" role="alert">
          <strong>Nincs adatbázis bekötve.</strong> A regisztrációk most csak ideiglenesen tárolódnak, és egy újratelepítéskor
          elvesznek. Railway-en add hozzá a Postgres szolgáltatást, és állítsd be a <code>DATABASE_URL</code> változót.
        </div>
      )}

      <div className="fadm-stats" role="tablist" aria-label="Szűrés állapot szerint">
        {(
          [
            ['all', counts.all, 'regisztrált'],
            ['pending', counts.pending, 'engedélyre vár'],
            ['access', counts.access, 'hozzáfér a Videótárhoz'],
            ['blocked', counts.blocked, 'letiltva']
          ] as [Filter, number, string][]
        ).map(([id, n, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={filter === id}
            className={`fadm-stat fadm-stat--${id}${filter === id ? ' is-active' : ''}`}
            onClick={() => setFilter(id)}
          >
            <span className="fadm-stat-value">{n}</span>
            <span className="fadm-stat-label">{label}</span>
          </button>
        ))}
      </div>

      {msg.ok && <div className="notice notice--ok" role="status">{msg.ok}</div>}
      {msg.error && <div className="notice notice--warn" role="alert">{msg.error}</div>}

      {showAdd && (
        <AddMemberForm
          pending={pending}
          onSubmit={(d) =>
            run(async () => {
              const r = await addMember(d);
              if (r.ok) setShowAdd(false);
              return r;
            })
          }
        />
      )}

      <div className="fadm-toolbar">
        <input
          className="ff-form-input"
          type="search"
          placeholder="Keresés névre, e-mailre, telefonra, megjegyzésre…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Keresés a felhasználók között"
        />
        <div className="filter-bar" style={{ margin: 0 }}>
          {filters.map((f) => (
            <button key={f.id} type="button" className={`filter-chip${filter === f.id ? ' is-active' : ''}`} onClick={() => setFilter(f.id)}>
              {f.label}
              {f.id !== 'all' && <span className="fadm-chip-count">{counts[f.id]}</span>}
            </button>
          ))}
        </div>
      </div>

      {list.length > 0 && (
        <div className={`fadm-bulk${selectedIds.length ? ' is-active' : ''}`}>
          <label className="fadm-check">
            <input type="checkbox" checked={allVisibleSelected} onChange={toggleAllVisible} /> Mind kijelölése ({list.length})
          </label>
          {selectedIds.length > 0 && (
            <>
              <span className="fadm-bulk-count">{selectedIds.length} kijelölve</span>
              <button type="button" className="ff-btn ff-btn--lime ff-btn--small" disabled={pending} onClick={() => bulk(true)}>
                Hozzáférés megadása
              </button>
              <button type="button" className="ff-btn ff-btn--small fadm-ghost" disabled={pending} onClick={() => bulk(false)}>
                Hozzáférés visszavonása
              </button>
              <button type="button" className="fadm-link" onClick={() => setSelected(new Set())}>Kijelölés törlése</button>
            </>
          )}
        </div>
      )}

      {list.length === 0 ? (
        <p className="empty">{members.length === 0 ? 'Még senki nem regisztrált.' : 'Nincs a szűrésnek megfelelő felhasználó.'}</p>
      ) : (
        <div className="fadm-list">
          {list.map((m) => {
            const s = statusOf(m, today);
            const open = openId === m.id;
            const on = m.videoAccess && !m.blocked;
            return (
              <div key={m.id} className={`fadm-row fadm-row--${s}${open ? ' is-open' : ''}`}>
                <div className="fadm-row-main">
                  <input
                    type="checkbox"
                    className="fadm-select"
                    checked={selected.has(m.id)}
                    onChange={() => toggleSelect(m.id)}
                    aria-label={`${m.name} kijelölése`}
                  />
                  <button type="button" className="fadm-person" onClick={() => setOpenId(open ? null : m.id)} aria-expanded={open}>
                    <span className="fadm-name">{m.name}</span>
                    <span className="fadm-email">{m.email}{m.phone ? ` · ${m.phone}` : ''}</span>
                    <span className="fadm-sub">
                      Regisztrált: {huDate(m.createdAt)}
                      {m.lastLoginAt ? ` · utolsó belépés: ${huDate(m.lastLoginAt)}` : ''}
                      {m.note ? ` · ${m.note}` : ''}
                    </span>
                  </button>
                  <div className="fadm-status">
                    <span className={`fadm-badge fadm-badge--${s}`}>{statusLabel[s]}</span>
                    <span className="fadm-until">
                      {m.videoAccess ? (m.accessUntil ? `eddig: ${huDate(m.accessUntil)}` : 'lejárat nélkül') : 'nincs hozzáférés'}
                    </span>
                  </div>
                  <div className="fadm-actions">
                    <label className={`fadm-switch${m.blocked ? ' is-disabled' : ''}`} title={m.blocked ? 'Letiltott fiók' : undefined}>
                      <input
                        type="checkbox"
                        role="switch"
                        checked={on}
                        disabled={pending || m.blocked}
                        onChange={(e) => run(() => setAccess(m.id, e.target.checked))}
                        aria-label={`${m.name} Videótár-hozzáférése`}
                      />
                      <span className="fadm-switch-track" aria-hidden="true" />
                      <span className="fadm-switch-label">Videótár</span>
                    </label>
                    <button type="button" className="fadm-more" onClick={() => setOpenId(open ? null : m.id)} aria-expanded={open}>
                      {open ? 'Bezár' : 'Kezelés'}
                    </button>
                  </div>
                </div>
                {open && (
                  <MemberDetails
                    key={`${m.videoAccess}-${m.accessUntil}-${m.blocked}-${m.email}`}
                    m={m}
                    today={today}
                    pending={pending}
                    run={run}
                    onDeleted={() => setOpenId(null)}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}

function MemberDetails({
  m,
  today,
  pending,
  run,
  onDeleted
}: {
  m: PublicMember;
  today: string;
  pending: boolean;
  run: (fn: () => Promise<AdminResult>) => void;
  onDeleted: () => void;
}) {
  const [until, setUntil] = useState(m.accessUntil || '');
  const [name, setName] = useState(m.name);
  const [email, setEmail] = useState(m.email);
  const [phone, setPhone] = useState(m.phone || '');
  const [note, setNote] = useState(m.note || '');
  const [pw, setPw] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="fadm-details">
      <div className="fadm-block">
        <h3>Videótár-hozzáférés</h3>
        <p className="session-meta">
          Lejárat nélkül a hozzáférés addig él, amíg vissza nem vonod. Ha megadsz egy utolsó napot, utána automatikusan megszűnik.
        </p>
        <div className="fadm-inline">
          <label className="ff-form-group">
            <span className="ff-form-label">Utolsó nap (nem kötelező)</span>
            <input type="date" className="ff-form-input" min={today} value={until} onChange={(e) => setUntil(e.target.value)} />
          </label>
          <button type="button" className="ff-btn ff-btn--lime ff-btn--small" disabled={pending || m.blocked} onClick={() => run(() => setAccess(m.id, true, until))}>
            {m.videoAccess ? 'Mentés' : 'Hozzáférés megadása'}
          </button>
          {until && (
            <button type="button" className="fadm-link" onClick={() => setUntil('')}>Lejárat törlése</button>
          )}
          {m.videoAccess && (
            <button type="button" className="ff-btn ff-btn--small fadm-ghost" disabled={pending} onClick={() => run(() => setAccess(m.id, false))}>
              Hozzáférés visszavonása
            </button>
          )}
        </div>
        <div className="fadm-inline">
          <span className="session-meta">Gyors hosszabbítás:</span>
          {[1, 3, 6, 12].map((n) => (
            <button key={n} type="button" className="filter-chip" disabled={pending || m.blocked} onClick={() => run(() => extendAccess(m.id, n))}>
              +{n} hónap
            </button>
          ))}
        </div>
      </div>

      <div className="fadm-block">
        <h3>Adatok</h3>
        <div className="form-row-2">
          <label className="ff-form-group"><span className="ff-form-label">Név</span><input className="ff-form-input" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="ff-form-group"><span className="ff-form-label">E-mail</span><input className="ff-form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="ff-form-group"><span className="ff-form-label">Telefon</span><input className="ff-form-input" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
          <label className="ff-form-group"><span className="ff-form-label">Megjegyzés (csak az admin látja)</span><input className="ff-form-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="pl. átutalt dec. 1." /></label>
        </div>
        <button type="button" className="ff-btn ff-btn--sky ff-btn--small" disabled={pending} onClick={() => run(() => saveMemberDetails(m.id, { name, email, phone, note }))}>
          Adatok mentése
        </button>
      </div>

      <div className="fadm-block">
        <h3>Új jelszó</h3>
        <p className="session-meta">Ha a felhasználó elfelejtette a jelszavát, itt adhatsz neki újat.</p>
        <div className="fadm-inline">
          <input className="ff-form-input" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="legalább 8 karakter" aria-label="Új jelszó" />
          <button type="button" className="filter-chip" onClick={() => setPw(randomPassword())}>Generálás</button>
          <button
            type="button"
            className="ff-btn ff-btn--sky ff-btn--small"
            disabled={pending || pw.length < 8}
            onClick={() =>
              run(async () => {
                const r = await setMemberPassword(m.id, pw);
                if (r.ok) r.ok += ` Add meg neki: ${pw}`;
                return r;
              })
            }
          >
            Jelszó beállítása
          </button>
        </div>
      </div>

      <div className="fadm-block fadm-danger">
        <button type="button" className="ff-btn ff-btn--small fadm-ghost" disabled={pending} onClick={() => run(() => setBlocked(m.id, !m.blocked))}>
          {m.blocked ? 'Fiók feloldása' : 'Fiók letiltása'}
        </button>
        {confirmDelete ? (
          <>
            <span className="session-meta">Biztosan törlöd {m.name} fiókját? Ez nem vonható vissza.</span>
            <button
              type="button"
              className="ff-btn ff-btn--small fadm-delete"
              disabled={pending}
              onClick={() =>
                run(async () => {
                  const r = await removeMember(m.id);
                  if (r.ok) onDeleted();
                  return r;
                })
              }
            >
              Igen, törlöm
            </button>
            <button type="button" className="filter-chip" onClick={() => setConfirmDelete(false)}>Mégse</button>
          </>
        ) : (
          <button type="button" className="ff-btn ff-btn--small fadm-ghost" onClick={() => setConfirmDelete(true)}>Fiók törlése</button>
        )}
      </div>
    </div>
  );
}

function AddMemberForm({
  pending,
  onSubmit
}: {
  pending: boolean;
  onSubmit: (d: { name: string; email: string; phone: string; password: string; access: boolean; until: string }) => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState(randomPassword);
  const [access, setAccessState] = useState(true);
  const [until, setUntil] = useState('');
  return (
    <form
      className="panel fadm-panel"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ name, email, phone, password, access, until: access ? until : '' });
      }}
    >
      <h2>Új felhasználó felvétele</h2>
      <div className="form-row-2">
        <label className="ff-form-group"><span className="ff-form-label">Név</span><input className="ff-form-input" required value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="ff-form-group"><span className="ff-form-label">E-mail</span><input className="ff-form-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="ff-form-group"><span className="ff-form-label">Telefon (nem kötelező)</span><input className="ff-form-input" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        <label className="ff-form-group"><span className="ff-form-label">Jelszó (ezt add meg neki)</span><input className="ff-form-input" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      </div>
      <label className="ff-check" style={{ margin: '6px 0 12px' }}>
        <input type="checkbox" checked={access} onChange={(e) => setAccessState(e.target.checked)} /> Rögtön kapjon hozzáférést a Videótárhoz
      </label>
      {access && (
        <label className="ff-form-group" style={{ maxWidth: 260 }}>
          <span className="ff-form-label">Hozzáférés utolsó napja (nem kötelező)</span>
          <input type="date" className="ff-form-input" value={until} onChange={(e) => setUntil(e.target.value)} />
        </label>
      )}
      <button className="ff-btn ff-btn--lime" disabled={pending}>Felhasználó felvétele</button>
    </form>
  );
}
