import { NextResponse } from 'next/server';
import { isAdminLoggedIn } from '@/lib/adminAuth';
import { listSectionRows } from '@/lib/cms/store';
import { ALLOWED_MIME, MAX_UPLOAD_BYTES, deleteMedia, listBuiltInImages, listUploadedMedia, saveMedia } from '@/lib/cms/media';

// Az admin képtára: feltöltött képek listája, feltöltés és törlés.
export const dynamic = 'force-dynamic';

const noStore = { 'Cache-Control': 'private, no-store' };
const unauthorized = () => NextResponse.json({ error: 'Lejárt az admin belépés.' }, { status: 401, headers: noStore });

export async function GET() {
  if (!(await isAdminLoggedIn())) return unauthorized();
  try {
    const [uploaded, builtIn] = await Promise.all([listUploadedMedia(), listBuiltInImages()]);
    return NextResponse.json({ uploaded, builtIn }, { headers: noStore });
  } catch (e) {
    console.error('[képtár] lista:', e);
    return NextResponse.json({ error: 'A képtárat nem sikerült betölteni.' }, { status: 500, headers: noStore });
  }
}

/** Kép feltöltése (multipart: file, width, height). A böngésző feltöltés előtt kicsinyíti. */
export async function POST(req: Request) {
  if (!(await isAdminLoggedIn())) return unauthorized();
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Hibás feltöltés.' }, { status: 400, headers: noStore });
  }
  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'Nincs kiválasztott kép.' }, { status: 400, headers: noStore });
  if (!ALLOWED_MIME.includes(file.type)) {
    return NextResponse.json({ error: 'Csak JPG, PNG, WebP, GIF vagy AVIF kép tölthető fel.' }, { status: 400, headers: noStore });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: 'A kép túl nagy (legfeljebb 8 MB lehet).' }, { status: 400, headers: noStore });
  }
  const num = (v: FormDataEntryValue | null) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
  };
  try {
    const item = await saveMedia({
      name: String(form.get('name') || file.name || 'kep'),
      mime: file.type,
      data: Buffer.from(await file.arrayBuffer()),
      width: num(form.get('width')),
      height: num(form.get('height'))
    });
    return NextResponse.json({ item }, { headers: noStore });
  } catch (e) {
    console.error('[képtár] feltöltés:', e);
    return NextResponse.json({ error: 'A képet nem sikerült elmenteni.' }, { status: 500, headers: noStore });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAdminLoggedIn())) return unauthorized();
  const id = new URL(req.url).searchParams.get('id') || '';
  try {
    // használatban lévő képet nem törlünk, különben a weboldalon törött kép maradna
    const rows = await listSectionRows();
    if (JSON.stringify(rows).includes(`/media/${id}`)) {
      return NextResponse.json(
        { error: 'Ez a kép még szerepel valamelyik szekcióban (publikálva vagy piszkozatban), ezért nem törölhető.' },
        { status: 409, headers: noStore }
      );
    }
    await deleteMedia(id);
    return NextResponse.json({ ok: true }, { headers: noStore });
  } catch (e) {
    console.error('[képtár] törlés:', e);
    return NextResponse.json({ error: 'A képet nem sikerült törölni.' }, { status: 500, headers: noStore });
  }
}
