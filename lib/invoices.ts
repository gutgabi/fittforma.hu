import 'server-only';
import { env } from '@/lib/config';

export interface InvoiceInput {
  buyerName: string;
  buyerEmail: string;
  itemName: string;
  amountHuf: number; // bruttó
}

export interface InvoiceResult {
  number: string;
  url: string | null;
}

/**
 * Számla kiállítása a beállított számlázóval.
 * INVOICE_PROVIDER=none esetén nem állít ki számlát; a fizetés adatai az adminban
 * (Fizetések menü) látszanak, onnan kézzel számlázható.
 * A Számlázz.hu és a Billingo bekötése akkor készül el, amikor az ügyfél kiválasztja
 * a szolgáltatót (mindkettőhöz API-kulcs és a cég számlázási adatai kellenek).
 */
export async function issueInvoice(input: InvoiceInput): Promise<InvoiceResult | null> {
  switch (env.invoiceProvider) {
    case 'none':
      return null;
    case 'szamlazzhu':
    case 'billingo':
      console.warn(`[számlázás] A(z) ${env.invoiceProvider} bekötése még nincs kész; számla nem készült:`, input.itemName);
      return null;
  }
}
