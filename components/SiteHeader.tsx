'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { site } from '@/lib/config';

type NavItem = { href: string; label: string; children?: { href: string; label: string }[] };

const nav: NavItem[] = [
  { href: '/', label: 'Főoldal' },
  { href: '/rolam', label: 'Rólam' },
  { href: '/online-tornak', label: 'Online és LIVE tornák' },
  { href: '/videotar', label: 'Videótár' },
  { href: '/csoportos-edzesek', label: 'Ahol még találkozhatunk' },
  { href: '/kapcsolat', label: 'Kapcsolat' }
];

// A mobilmenüben minden oldal egy listában látszik
const mobileNav: { href: string; label: string }[] = [
  { href: '/', label: 'Főoldal' },
  { href: '/rolam', label: 'Rólam' },
  { href: '/csoportos-edzesek', label: 'FittForma – Csoportos edzések' },
  { href: '/online-tornak', label: 'FittForma – Online és LIVE tornák' },
  { href: '/videotar', label: 'Videótár' },
  { href: '/kapcsolat', label: 'Kapcsolat' }
];

// Oldalak, ahol nincs sötét hero a fejléc alatt: ott a fejléc mindig "görgetett" (világos) állapotú.
const lightTopPrefixes = ['/fiok', '/videotar/edzesek', '/admin', '/belepes', '/regisztracio', '/jelszo', '/aszf', '/adatvedelem', '/impresszum', '/jelentkezes', '/kepzesek'];

export function SiteHeader({
  loggedIn,
  isAdmin,
  accountHref = '/fiok',
  accountLabel = 'Fiókom'
}: {
  loggedIn: boolean;
  isAdmin: boolean;
  accountHref?: string;
  accountLabel?: string;
}) {
  const pathname = usePathname() || '/';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [barHidden, setBarHidden] = useState(false);
  const forceLight = lightTopPrefixes.some((p) => pathname.startsWith(p));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const bar = document.getElementById('announcementBar');
    const h = !barHidden && bar && !scrolled ? bar.offsetHeight : 0;
    document.documentElement.style.setProperty('--announcement-bar-offset', `${h}px`);
  }, [scrolled, barHidden]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const isItemActive = (item: NavItem) => isActive(item.href) || Boolean(item.children?.some((c) => isActive(c.href)));

  return (
    <>
      {!barHidden && (
        <div className="announcement-bar" id="announcementBar">
          <Link href="/csoportos-edzesek" className="announcement-bar-link">
            <strong>GUT GABI:</strong> {site.tagline} Csoportos edzések, online LIVE tornák és Videótár.
          </Link>
          <button className="announcement-bar-close" aria-label="Értesítés bezárása" onClick={() => setBarHidden(true)}>
            &times;
          </button>
        </div>
      )}
      <header className={`site-header${scrolled || forceLight ? ' is-scrolled' : ''}`} id="header">
        <div className="header-inner">
          <div className="header-logo">
            <Link href="/" aria-label="FittForma by Gut Gabi – kezdőlap">
              {/* Görgetés előtt a fehér változat látszik a sötét hero fölött, utána a színes */}
              <img src="/assets/images/fittforma-header-logo-pasztell.png" alt="FittForma by Gut Gabi" className="logo-color-img brand-ff" width={600} height={200} />
              <img src="/assets/images/fittforma-logo-inverz.png" alt="" aria-hidden="true" className="logo-white-img brand-ff" width={700} height={212} />
            </Link>
          </div>

          <nav className="header-nav" aria-label="Fő navigáció">
            <ul className="header-nav-list">
              {nav.map((item) => (
                <li
                  key={item.href}
                  className={`header-nav-item${isItemActive(item) ? ' is-active' : ''}${item.children ? ' has-sub' : ''}`}
                >
                  <Link href={item.href} className="header-nav-link" aria-current={isActive(item.href) && !item.children ? 'page' : undefined}>
                    {item.label}
                    {item.children && <span className="header-nav-caret" aria-hidden="true" />}
                  </Link>
                  {item.children && (
                    <ul className="header-subnav">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className={pathname === c.href ? 'is-active' : undefined}>
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="header-actions">
            {isAdmin && (
              <Link href="/admin" className="header-admin-link">
                Admin
              </Link>
            )}
            <Link href={loggedIn ? accountHref : '/belepes'} className="header-login-btn">
              {loggedIn ? accountLabel : 'Belépés'} &rarr;
            </Link>
          </div>

          <button
            className="header-burger"
            aria-label={open ? 'Menü bezárása' : 'Menü megnyitása'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span></span>
            <span></span>
          </button>
        </div>

        <div className={`mobile-menu-drawer${open ? ' is-open' : ''}`} id="mobileMenuDrawer">
          <ul className="mobile-menu-list">
            {mobileNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={isActive(item.href) ? 'is-highlight' : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
            {isAdmin && (
              <li>
                <Link href="/admin">Admin</Link>
              </li>
            )}
            <li>
              <Link href={loggedIn ? accountHref : '/belepes'} className="is-highlight">
                {loggedIn ? accountLabel : 'Belépés'} &rarr;
              </Link>
            </li>
          </ul>
        </div>
      </header>
    </>
  );
}
