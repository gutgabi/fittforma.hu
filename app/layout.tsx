import type { Metadata } from 'next';
import { Montserrat, Mulish } from 'next/font/google';
import './styles/legacy-base.css';
import './styles/legacy-app.css';
import './styles/platform.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { getProfile } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/config';
import { isDemoLoggedIn } from '@/lib/demoAuth';
import { site } from '@/lib/config';

// A betűtípusok a saját tárhelyről töltődnek (nincs Google-kérés a látogató böngészőjéből).
const mulish = Mulish({ subsets: ['latin', 'latin-ext'], variable: '--ff-mulish', display: 'swap', style: ['normal', 'italic'] });
const montserrat = Montserrat({ subsets: ['latin', 'latin-ext'], variable: '--ff-montserrat', display: 'swap' });

// Az időpontok (pl. Közelgő alkalmak) 10 percenként frissülnek akkor is, ha az oldal statikusan épül
export const revalidate = 600;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'Gut Gabi | FittForma – Neked, Érted, Rólad szól!', template: '%s | Gut Gabi' },
  description: site.mission,
  openGraph: {
    type: 'website',
    locale: 'hu_HU',
    siteName: 'Gut Gabi',
    images: ['/assets/images/hero-gabi-main.jpg']
  }
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const profile = await getProfile();
  const videoLogin = !isSupabaseConfigured && (await isDemoLoggedIn());
  return (
    <html lang="hu" className={`${mulish.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <body>
        {/* A sablon ovális maszkja és színszűrője, amelyekre a CSS hivatkozik */}
        <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
          <defs>
            <clipPath id="sqsp-horizontal-oval" clipPathUnits="objectBoundingBox">
              <path d="M0,0.5 A0.35 0.35, 0 0 1, 1 0.5 A0.35 0.35, 0 0 1 0 0.5" />
            </clipPath>
            <filter id="recolor-accent" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="0 0 0 0 0.7137255 0 0 0 0 0.8 0 0 0 0 0.2352941 0 0 0 1 0" />
            </filter>
          </defs>
        </svg>
        <a href="#tartalom" className="skip-link">
          Ugrás a tartalomra
        </a>
        <SiteHeader
          loggedIn={Boolean(profile) || videoLogin}
          isAdmin={profile?.role === 'admin'}
          accountHref={videoLogin ? '/videotar/edzesek' : '/fiok'}
          accountLabel={videoLogin ? 'Videótár' : 'Fiókom'}
        />
        <main id="tartalom">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
