import { getMedia } from '@/lib/cms/media';

// Az admin felületen feltöltött képek kiszolgálása. A cím a kép azonosítója, a tartalma soha nem változik.
export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const media = await getMedia(id).catch(() => null);
  if (!media) return new Response('Nincs ilyen kép.', { status: 404 });
  return new Response(new Uint8Array(media.data), {
    headers: {
      'Content-Type': media.mime,
      'Content-Length': String(media.data.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
