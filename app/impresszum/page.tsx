import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { getSection } from '@/lib/cms/store';
import { legalImprint } from '@/lib/cms/schema';

export const metadata: Metadata = { title: 'Impresszum', robots: { index: true } };

export default async function ImprintPage() {
  const c = await getSection(legalImprint);
  return <LegalPage title={c.title} updated={c.updated} body={c.body} />;
}
