import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { getSection } from '@/lib/cms/store';
import { legalTerms } from '@/lib/cms/schema';

export const metadata: Metadata = { title: 'Általános Szerződési Feltételek' };

export default async function TermsPage() {
  const c = await getSection(legalTerms);
  return <LegalPage title={c.title} updated={c.updated} body={c.body} />;
}
