import Link from 'next/link';
import { NewsletterForm } from '@/components/NewsletterForm';
import { getSection } from '@/lib/cms/store';
import { contactInfo, footer } from '@/lib/cms/schema';

const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;

export async function SiteFooter() {
  const year = new Date().getFullYear();
  const [contact, f] = await Promise.all([getSection(contactInfo), getSection(footer)]);
  return (
    <footer className="site-footer platform-footer" id="lablec">
      <div className="ff-container platform-footer-grid">
        <div className="platform-footer-brand">
          <Link href="/" aria-label="FittForma by Gut Gabi – kezdőlap">
            <img src="/assets/images/fittforma-logo-inverz.png" alt="FittForma by Gut Gabi" className="platform-footer-logo brand-ff" width={700} height={212} />
          </Link>
          <p className="platform-footer-tagline">{f.tagline}</p>
          <p className="platform-footer-contact">
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
            <br />
            <a href={telHref(contact.phone)}>{contact.phone}</a>
          </p>
          <div className="platform-footer-social">
            {f.instagram && (
              <a href={f.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <img src="/assets/images/icon-instagram.webp" alt="" width={28} height={28} />
              </a>
            )}
            {f.facebook && (
              <a href={f.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <img src="/assets/images/icon-facebook.webp" alt="" width={28} height={28} />
              </a>
            )}
          </div>
        </div>

        <nav className="platform-footer-col" aria-label="FittForma">
          <p className="platform-footer-title">{f.col1Title}</p>
          <Link href="/csoportos-edzesek">Csoportos edzések</Link>
          <Link href="/online-tornak">Online és LIVE tornák</Link>
          <Link href="/videotar">Videótár</Link>
          <Link href="/csoportos-edzesek#rendezvenynaptar">Rendezvények</Link>
          <Link href="/csoportos-edzesek#sportegyesulet">Gut Gabi Sportegyesület</Link>
        </nav>

        <nav className="platform-footer-col" aria-label="Gut Gabi">
          <p className="platform-footer-title">{f.col2Title}</p>
          <Link href="/rolam">Rólam</Link>
          <Link href="/tagsag">Online tagság</Link>
          <Link href="/kapcsolat">Kapcsolat</Link>
        </nav>

        <div className="platform-footer-col platform-footer-news">
          <p className="platform-footer-title">{f.newsTitle}</p>
          <NewsletterForm />
        </div>
      </div>
      <div className="ff-container platform-footer-bottom">
        <span>© {year} {f.copyright}</span>
        <nav aria-label="Jogi információk">
          <Link href="/aszf">ÁSZF</Link>
          <Link href="/adatvedelem">Adatvédelem</Link>
          <Link href="/impresszum">Impresszum</Link>
          <Link href="/admin-belepes" className="footer-admin-link" rel="nofollow">Admin belépés</Link>
        </nav>
      </div>
    </footer>
  );
}
