import type { Metadata } from 'next';
import Link from 'next/link';
import { FullHero } from '@/components/FullHero';
import { getPlans } from '@/lib/data';
import { formatHuf } from '@/lib/format';
import { getBunnyVideos, isBunnyConfigured } from '@/lib/bunny';
import { videoCategories, isWorkoutCategory } from '@/lib/videoCategories';
import { inline } from '@/lib/cms/rich';
import { getSections } from '@/lib/cms/store';
import { vtBenefits, vtCategories, vtHero, vtJoin, vtPreview, vtSteps } from '@/lib/cms/schema';

// A Bunny Stream videólista 5 percenként frissül
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Videótár',
  description: 'A FittForma élő edzéseinek felvételei rendszerezve, bárhol és bármikor visszanézhetően, havi tagsággal.'
};

// A kategóriakártyák képeinek kivágása és színe (a szöveg és a kép az admin felületen szerkeszthető)
const catPositions = ['22% 25%', '72% 20%', 'center 30%', 'center 45%', 'center 30%', 'center 8%'];

// A videótár felületének vizuális előnézete, valódi videók nélkül
const mockTiles = [
  { cat: 'Alakformáló', len: '45 perc', tone: 'lime' },
  { cat: 'Kardio', len: '35 perc', tone: 'turquoise' },
  { cat: 'Mini', len: '20 perc', tone: 'lime' },
  { cat: 'Stretching', len: '30 perc', tone: 'turquoise' },
  { cat: 'Step', len: '40 perc', tone: 'lime' },
  { cat: 'Tabata', len: '25 perc', tone: 'turquoise' }
];

export default async function VideoLibraryLanding() {
  const [plans, c] = await Promise.all([
    getPlans(),
    getSections({ hero: vtHero, steps: vtSteps, preview: vtPreview, cats: vtCategories, benefits: vtBenefits, join: vtJoin })
  ]);
  const plan = plans[0];
  // Előnézet a valódi Bunny Stream videókból (csak bélyegkép és cím; lejátszani belépés után lehet)
  let preview: { id: string; title: string; cat: string; len: string; thumb: string | null }[] = [];
  let total = 0;
  if (isBunnyConfigured()) {
    try {
      const all = await getBunnyVideos();
      total = all.length;
      // A „bepillantás” egy edzésoldalt mutat: csak edzésvideók (Mozgás), kategóriánként váltakozva, hogy változatos legyen.
      const workouts = all.filter((v) => v.category_id && isWorkoutCategory(v.category_id));
      const byCat = new Map<string, typeof workouts>();
      for (const v of workouts) byCat.set(v.category_id!, [...(byCat.get(v.category_id!) || []), v]);
      const picked: typeof workouts = [];
      for (let round = 0; picked.length < 6 && round < 6; round++) {
        for (const list of byCat.values()) if (list[round] && picked.length < 6) picked.push(list[round]);
      }
      preview = picked.map((v) => ({
        id: v.id,
        title: v.title,
        cat: videoCategories.find((c) => c.id === v.category_id)?.name || 'Egyéb',
        len: `${v.duration_min} perc`,
        thumb: v.thumbnail_url
      }));
    } catch {
      preview = [];
    }
  }

  return (
    <>
      <FullHero
        id="nyito"
        variant="sport"
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        lead={c.hero.lead}
        image={c.hero.image}
        position={c.hero.focus}
        strongShade
        buttons={[
          { href: '/tagsag', label: c.hero.btn1, primary: true },
          { href: '/belepes?next=/videotar/edzesek', label: c.hero.btn2 }
        ]}
      />

      {/* 1. Hogyan működik */}
      <section className="section tone-white" id="hogyan-mukodik">
        <div className="ff-container">
          <div className="section-head">
            <div>
              <span className="ff-section-eyebrow eyebrow-sport">{c.steps.eyebrow}</span>
              <h2 className="ff-section-title">{c.steps.title}</h2>
            </div>
            <p className="ff-section-lead" style={{ maxWidth: 520 }}>
              {inline(c.steps.lead)}
            </p>
          </div>
          <ol className="vt-steps">
            {c.steps.steps.map((s, i) => (
              <li key={i} className="vt-step">
                <span className="vt-step-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{inline(s.text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 2. A felület vizuális előnézete */}
      <section className="section section--dark vt-preview-section" id="bepillantas">
        <div className="ff-container">
          <div className="section-head">
            <div>
              <span className="ff-section-eyebrow">{c.preview.eyebrow}</span>
              <h2 className="ff-section-title">{c.preview.title}</h2>
            </div>
            <p className="ff-section-lead" style={{ maxWidth: 520 }}>
              {inline(c.preview.lead)} {total > 0 ? c.preview.count.replace('{db}', String(total)) : c.preview.empty}
            </p>
          </div>
          <div className="vt-browser" aria-hidden="true">
            <div className="vt-browser-bar">
              <span /><span /><span />
              <div className="vt-browser-url">gutgabi.hu/videotar</div>
            </div>
            <div className="vt-browser-body">
              <div className="vt-mock-top">
                <div>
                  <div className="vt-mock-eyebrow">FittForma Videótár</div>
                  <div className="vt-mock-title">Melyik edzéssel kezdünk ma?</div>
                </div>
                <div className="vt-mock-search">Keresés a videók között…</div>
              </div>
              <div className="vt-mock-chips">
                <span className="is-on">Összes</span>
                <span>&#9829; Kedvenceim</span>
                <span>Alakformáló</span>
                <span>Kardio</span>
                <span>Mini</span>
                <span>Stretching</span>
                <span>Step</span>
                <span>Tabata</span>
              </div>
              <div className="vt-mock-grid">
                {preview.length > 0
                  ? preview.map((t, i) => (
                      <div key={t.id} className={`vt-mock-tile vt-mock-tile--${i % 2 ? 'turquoise' : 'lime'}`}>
                        <div className="vt-mock-thumb vt-mock-thumb--photo">
                          {t.thumb && <img src={t.thumb} alt="" loading="lazy" decoding="async" />}
                          <span className="vt-mock-play">&#9654;</span>
                          <span className="vt-mock-soon">Tagoknak</span>
                          <span className="vt-mock-len">{t.len}</span>
                        </div>
                        <div className="vt-mock-meta">
                          <span className="vt-mock-cat">{t.cat}</span>
                          <span className="vt-mock-name">{t.title}</span>
                        </div>
                      </div>
                    ))
                  : mockTiles.map((t, i) => (
                      <div key={i} className={`vt-mock-tile vt-mock-tile--${t.tone}`}>
                        <div className="vt-mock-thumb">
                          <span className="vt-mock-play">&#9654;</span>
                          <span className="vt-mock-soon">Hamarosan</span>
                          <span className="vt-mock-len">{t.len}</span>
                        </div>
                        <div className="vt-mock-meta">
                          <span className="vt-mock-cat">{t.cat}</span>
                          <span className="vt-mock-line" />
                          <span className="vt-mock-line vt-mock-line--short" />
                        </div>
                      </div>
                    ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Kategóriák */}
      <section className="section tone-lime-soft" id="kategoriak">
        <div className="ff-container">
          <div className="section-head">
            <div>
              <span className="ff-section-eyebrow eyebrow-sport">{c.cats.eyebrow}</span>
              <h2 className="ff-section-title">{c.cats.title}</h2>
            </div>
          </div>
          <div className="vt-cats">
            {c.cats.cats.map((cat, i) => (
              <article key={i} className={`vt-cat vt-cat--${i % 2 ? 'coaching' : 'sport'}`}>
                <div className="vt-cat-media">
                  {cat.image && <img src={cat.image} alt="" loading="lazy" style={{ objectPosition: catPositions[i] || 'center center' }} />}
                  {cat.length && <span className="vt-cat-len">{cat.length}</span>}
                  <span className="vt-cat-lock">Tagoknak</span>
                </div>
                <div className="vt-cat-body">
                  <h3>{cat.name}</h3>
                  <p>{inline(cat.text)}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Előnyök */}
      <section className="section section--white" id="elonyok">
        <div className="ff-container vt-benefits">
          <div className="vt-benefits-media">
            <img src={c.benefits.image} alt="A FittForma Videótár számítógépen, tableten és telefonon" loading="lazy" />
          </div>
          <div>
            <span className="ff-section-eyebrow eyebrow-sport">{c.benefits.eyebrow}</span>
            <h2 className="ff-section-title">{c.benefits.title}</h2>
            <ul className="vt-benefit-list">
              {c.benefits.items.map((b, i) => (
                <li key={i}>
                  <strong>{b.title}</strong>
                  <span>{inline(b.text)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5. Tagság */}
      <section className="section vt-join-section" id="csatlakozas">
        <div className="ff-container vt-join">
          <div>
            <span className="ff-section-eyebrow">{c.join.eyebrow}</span>
            <h2 className="ff-section-title">{c.join.title}</h2>
            <p className="ff-section-lead">{inline(c.join.lead)}</p>
          </div>
          <div className="vt-join-card">
            <span className="vt-join-label">{plan?.name || 'Havi tagság'}</span>
            <span className="vt-join-price">{plan ? formatHuf(plan.price_huf) : ''}</span>
            <span className="vt-join-per">{c.join.per}</span>
            <Link href="/tagsag" className="ff-btn ff-btn--lime ff-btn--block">{c.join.btn}</Link>
            <Link href="/videotar/edzesek" className="vt-join-login">{c.join.login}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
