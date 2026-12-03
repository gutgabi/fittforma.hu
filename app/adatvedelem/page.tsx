import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { getSection } from '@/lib/cms/store';
import { legalPrivacy } from '@/lib/cms/schema';

export const metadata: Metadata = { title: 'Adatkezelési tájékoztató' };

export default async function PrivacyPage() {
  const c = await getSection(legalPrivacy);
  return <LegalPage title={c.title} updated={c.updated} body={c.body} />;
}
