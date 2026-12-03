import { Markdown } from '@/lib/cms/rich';

/** Jogi oldal (ÁSZF, adatvédelem, impresszum). A szöveg az admin felületen szerkeszthető. */
export function LegalPage({ title, updated, body }: { title: string; updated: string; body: string }) {
  const unfinished = body.includes('[KITÖLTENDŐ') || updated.includes('[KITÖLTENDŐ');
  return (
    <div className="page-plain" id="jogi-szoveg">
      <div className="ff-container" style={{ maxWidth: 860 }}>
        <h1 className="ff-section-title">{title}</h1>
        <p className="session-meta" style={{ marginBottom: 20 }}>
          Hatályos: {updated}
        </p>
        {unfinished && (
          <div className="notice notice--warn">
            Sablon: a [KITÖLTENDŐ] részeket az ügyfél adataival kell kiegészíteni, és élesítés előtt jogásszal jóvá kell
            hagyatni.
          </div>
        )}
        <div className="prose">
          <Markdown source={body} />
        </div>
      </div>
    </div>
  );
}
