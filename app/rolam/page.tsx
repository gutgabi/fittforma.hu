import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { SplitSection } from '@/components/SplitSection';
import { inline } from '@/lib/cms/rich';
import { getSections } from '@/lib/cms/store';
import { aboutClosing, aboutCommunity, aboutGallery, aboutHero, aboutMission, aboutWho } from '@/lib/cms/schema';
import { PhotoGallery } from '@/components/PhotoGallery';

export const metadata: Metadata = {
  title: 'Rólam',
  description: 'Gut Gabi: edző, tréner, coach és egészségfejlesztő sportoktató. Ki vagyok, mi a küldetésem, és mi a FittForma közösség.'
};

export default async function AboutPage() {
  const c = await getSections({ hero: aboutHero, who: aboutWho, mission: aboutMission, community: aboutCommunity, closing: aboutClosing, gallery: aboutGallery });
  return (
    <>
      <PageHero
        eyebrow={c.hero.eyebrow}
        title={c.hero.title}
        lead={c.hero.lead}
        image={c.hero.image}
        align="left"
        position={c.hero.focus}
      />

      <SplitSection
        id="ki-vagyok"
        eyebrow={c.who.eyebrow}
        title={c.who.title}
        lead={c.who.lead}
        paragraphs={c.who.paragraphs}
        image={c.who.image}
        position="center 20%"
        collapsed
        cta={{ href: '/csoportos-edzesek', label: c.who.cta }}
      />

      <SplitSection
        id="kuldetesem"
        tone="cream"
        eyebrow={c.mission.eyebrow}
        title={c.mission.title}
        lead={c.mission.lead}
        paragraphs={c.mission.paragraphs}
        list={c.mission.list}
        closing={c.mission.closing}
        image={c.mission.image}
        position="center 35%"
        reverse
        collapsed
        cta={{ href: '/kapcsolat', label: c.mission.cta }}
      />

      <SplitSection
        id="kozosseg"
        tone="sky-soft"
        eyebrow={c.community.eyebrow}
        title={c.community.title}
        lead={c.community.lead}
        paragraphs={c.community.paragraphs}
        list={c.community.list}
        closing={c.community.closing}
        image={c.community.image}
        position="center top"
        collapsed
        cta={{ href: '/csoportos-edzesek#sportegyesulet', label: c.community.cta }}
      />

      <section className="section closing-band tone-cream" id="zaras">
        <div className="ff-container">
          <p className="mission-quote">{inline(c.closing.quote)}</p>
          <p className="closing-band-sub">{c.closing.sub}</p>
          <Link href="/csoportos-edzesek" className="ff-btn ff-btn--sky">
            {c.closing.btn}
          </Link>
        </div>
      </section>

      <PhotoGallery id="galeria" eyebrow={c.gallery.eyebrow} title={c.gallery.title} images={c.gallery.images.filter((i) => i.image)} />
    </>
  );
}
