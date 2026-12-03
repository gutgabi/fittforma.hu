import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const protectedPrefixes = ['/fiok', '/videotar/edzesek', '/admin', '/kepzesek'];

// Az admin szerkesztő előnézete (?elonezet=1): a kérés fejlécében jelezzük az oldalnak, hogy a piszkozatot mutassa.
// A fejlécet kívülről nem lehet beküldeni (mindig felülírjuk), és az oldal az admin belépést is ellenőrzi.
function withPreviewHeader(request: NextRequest): Headers {
  const h = new Headers(request.headers);
  h.delete('x-ff-elonezet');
  if (request.nextUrl.searchParams.get('elonezet') === '1') h.set('x-ff-elonezet', '1');
  return h;
}

export async function middleware(request: NextRequest) {
  const requestHeaders = withPreviewHeader(request);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isProtected = protectedPrefixes.some((p) => request.nextUrl.pathname.startsWith(p));
  if (!url || !key) {
    // Bemutató mód (nincs adatbázis): a tagi Videótár belépés nélkül is megnézhető
    // (a Videótárat és az admin felületet a saját belépésük védi)
    const ownLogin = ['/videotar/edzesek', '/admin'].some((p) => request.nextUrl.pathname.startsWith(p));
    if (isProtected && !ownLogin) {
      const to = request.nextUrl.clone();
      to.pathname = '/belepes';
      to.search = `?next=${encodeURIComponent(request.nextUrl.pathname)}`;
      return NextResponse.redirect(to);
    }
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  let response = NextResponse.next({ request: { headers: requestHeaders } });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        requestHeaders.set('cookie', request.cookies.toString());
        response = NextResponse.next({ request: { headers: requestHeaders } });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      }
    }
  });
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (isProtected && !user) {
    const to = request.nextUrl.clone();
    to.pathname = '/belepes';
    to.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`;
    return NextResponse.redirect(to);
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|assets/|media/|api/stripe/webhook).*)']
};
