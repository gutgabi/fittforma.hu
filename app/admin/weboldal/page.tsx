import type { Metadata } from 'next';
import Link from 'next/link';
import { allSections, findSection, pageOf, pages } from '@/lib/cms/schema';
import { mergeValues } from '@/lib/cms/fields';
import { listSectionRows, type SectionRow } from '@/lib/cms/store';
import { isDatabaseConfigured } from '@/lib/db';
import { SectionEditor } from './SectionEditor';

export const metadata: Metadata = { title: 'Weboldal szekciói', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

type Status = 'draft' | 'changed' | 'original';

function statusOf(row?: SectionRow): Status {
  if (row?.draft) return 'draft';
  if (row?.published && Object.keys(row.published).length > 0) return 'changed';
  return 'original';
}

const statusLabel: Record<Status, string> = { draft: 'Piszkozat', changed: 'Módosítva', original: '' };

const groups: { id: 'oldalak' | 'kozos' | 'jogi'; label: string }[] = [
  { id: 'oldalak', label: 'Oldalak' },
  { id: 'kozos', label: 'Minden oldalon' },
  { id: 'jogi', label: 'Jogi oldalak' }
];

export default async function WebsiteSectionsPage({ searchParams }: { searchParams: Promise<{ szekcio?: string }> }) {
  const { szekcio } = await searchParams;
  let rows: Record<string, SectionRow> = {};
  let loadError = '';
  try {
    rows = await listSectionRows();
  } catch (e) {
    console.error('[weboldal] betöltés:', e);
    loadError = 'A szekciókat nem sikerült betölteni az adatbázisból. Ellenőrizd a DATABASE_URL beállítást.';
  }

  const selected = (szekcio && findSection(szekcio)) || allSections[0];
  const page = pageOf(selected)!;
  const row = rows[selected.id];
  const published = mergeValues(selected, row?.published);
  const current = row?.draft ? mergeValues(selected, row.draft) : published;
  const draftCount = Object.values(rows).filter((r) => r.draft).length;

  return (
    <div className="cms">
      <aside className="cms-side" aria-label="Szekciók">
        <p className="cms-side-intro">
          Válaszd ki a szekciót, írd át a szövegét vagy cseréld a képét. A módosítás előbb csak az előnézetben látszik, a
          weboldalon a <strong>Publikálás</strong> után jelenik meg.
        </p>
        {draftCount > 0 && <p className="cms-side-drafts">{draftCount} szekcióban van nem publikált módosítás.</p>}
        {groups.map((g) => (
          <div key={g.id} className="cms-group">
            <p className="cms-group-title">{g.label}</p>
            {pages
              .filter((p) => p.group === g.id)
              .map((p) => {
                const secs = allSections.filter((s) => s.page === p.id);
                const open = p.id === page.id;
                return (
                  <details key={p.id} className="cms-page" open={open}>
                    <summary>
                      <span>{p.label}</span>
                      {secs.some((s) => rows[s.id]?.draft) && <span className="cms-dot" title="Nem publikált módosítás" />}
                    </summary>
                    <ul>
                      {secs.map((s) => {
                        const st = statusOf(rows[s.id]);
                        const active = s.id === selected.id;
                        const hidden = 'visible' in s.fields && mergeValues(s, rows[s.id]?.published).visible === false;
                        return (
                          <li key={s.id}>
                            <Link
                              href={`/admin/weboldal?szekcio=${encodeURIComponent(s.id)}`}
                              className={`cms-sec${active ? ' is-active' : ''}`}
                              aria-current={active ? 'page' : undefined}
                              scroll={false}
                            >
                              <span>{s.title}</span>
                              {(hidden || st !== 'original') && (
                                <span className="cms-badges">
                                  {hidden && <span className="cms-badge cms-badge--hidden">Rejtve</span>}
                                  {st !== 'original' && <span className={`cms-badge cms-badge--${st}`}>{statusLabel[st]}</span>}
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                );
              })}
          </div>
        ))}
      </aside>

      <div className="cms-main">
        {loadError && <div className="notice notice--warn">{loadError}</div>}
        {!isDatabaseConfigured() && (
          <div className="notice notice--warn">
            Nincs adatbázis bekötve: a módosítások csak ideiglenesen tárolódnak, és újratelepítéskor elvesznek.
          </div>
        )}
        <SectionEditor
          key={selected.id}
          section={selected}
          page={page}
          initial={current}
          published={published}
          hasDraft={Boolean(row?.draft)}
          publishedAt={row?.publishedAt ?? null}
        />
      </div>
    </div>
  );
}
