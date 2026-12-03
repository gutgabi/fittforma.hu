import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser, getProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { bunnyEmbedUrl } from '@/lib/bunny';
import type { Material, Program } from '@/lib/types';

export const metadata: Metadata = { title: 'Képzési anyagok', robots: { index: false } };

export default async function MaterialsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await requireUser(`/kepzesek/${slug}`);
  const supabase = (await createClient())!;
  const profile = await getProfile();
  const { data: program } = await supabase.from('programs').select('*').eq('slug', slug).maybeSingle();
  if (!program) notFound();
  const { data: access } = await supabase.rpc('has_program_access', { p_program: (program as Program).id });
  if (!access && profile?.role !== 'admin') {
    return (
      <div className="page-plain">
        <div className="ff-container">
          <div className="form-card" style={{ margin: '0 auto' }}>
            <h1 className="ff-section-title" style={{ fontSize: 36 }}>{(program as Program).title}</h1>
            <p style={{ marginBottom: 16 }}>Az anyagok a visszaigazolt jelentkezőknek érhetők el.</p>
            <Link href={`/program/${slug}`} className="ff-btn ff-btn--turquoise">A programról</Link>
          </div>
        </div>
      </div>
    );
  }
  // Az RLS csak jogosultnak adja vissza az anyagokat.
  const { data: materials } = await supabase.from('materials').select('*').eq('program_id', (program as Program).id).order('sort');
  const list = (materials as Material[]) || [];
  // Fájlokhoz 1 órás aláírt letöltési link
  const admin = createAdminClient();
  const links = await Promise.all(
    list.map(async (m) => {
      if (m.kind === 'file' && m.storage_path) {
        const { data } = await admin.storage.from('materials').createSignedUrl(m.storage_path, 3600);
        return data?.signedUrl || null;
      }
      if (m.kind === 'video' && m.bunny_video_id) return bunnyEmbedUrl(m.bunny_video_id);
      return m.url;
    })
  );

  return (
    <div className="page-plain">
      <div className="ff-container">
        <span className="ff-section-eyebrow eyebrow-coaching">Képzési anyagok</span>
        <h1 className="ff-section-title" style={{ fontSize: 44 }}>{(program as Program).title}</h1>
        {list.length === 0 ? (
          <p className="empty">Az anyagok hamarosan felkerülnek ide. Értesítünk e-mailben.</p>
        ) : (
          <div style={{ display: 'grid', gap: 18 }}>
            {list.map((m, i) => (
              <div key={m.id} className="panel">
                <div className="panel-head">
                  <h2 style={{ fontSize: 24 }}>{m.title}</h2>
                  <span className="pill pill--coaching">{m.kind === 'file' ? 'Fájl' : m.kind === 'video' ? 'Videó' : 'Link'}</span>
                </div>
                {m.kind === 'video' && links[i] ? (
                  <div className="player-frame">
                    <iframe src={links[i]!} title={m.title} allowFullScreen />
                  </div>
                ) : links[i] ? (
                  <a href={links[i]!} target="_blank" rel="noopener noreferrer" className="ff-btn ff-btn--turquoise ff-btn--small">
                    {m.kind === 'file' ? 'Letöltés' : 'Megnyitás'}
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
