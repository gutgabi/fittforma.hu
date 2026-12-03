'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [
  { href: '/admin', label: 'Felhasználók és Videótár' },
  { href: '/admin/weboldal', label: 'Weboldal szekciói' }
];

export function AdminTabs() {
  const path = usePathname() || '/admin';
  return (
    <nav className="fadm-tabs" aria-label="Admin menü">
      {tabs.map((t) => {
        const active = t.href === '/admin' ? path === '/admin' : path.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className={`fadm-tab${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
