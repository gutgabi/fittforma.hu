import 'server-only';
import { env, site } from '@/lib/config';
import { createAdminClient } from '@/lib/supabase/admin';
import { getStripe, hufToStripe } from '@/lib/stripe';
import { sendEmail } from '@/lib/email';
import { formatHuf } from '@/lib/format';

export type PaymentKind = 'subscription' | 'registration' | 'registrations' | 'booking';

export interface CheckoutInput {
  kind: PaymentKind;
  refId: string; // subscription / registration / booking azonosító
  userId: string;
  email: string;
  name: string;
  amountHuf: number;
  description: string;
  successPath: string;
  cancelPath: string;
  /** Időpontfoglalásnál a lefoglalt sáv ennyi idő után felszabadul, ha nincs fizetés. */
  holdMinutes?: number;
  /** Több alkalomra egyszerre jelentkezésnél a fizetéshez tartozó jelentkezések. */
  registrationIds?: string[];
}

/**
 * Fizetés indítása a beállított szolgáltatónál. Létrehoz egy függő `payments` sort,
 * és visszaadja az URL-t, ahová a felhasználót tovább kell küldeni.
 */
export async function startCheckout(input: CheckoutInput): Promise<string> {
  const db = createAdminClient();
  const { data: payment, error } = await db
    .from('payments')
    .insert({
      user_id: input.userId,
      kind: input.kind,
      ref_id: input.refId,
      amount_huf: input.amountHuf,
      status: 'pending',
      provider: env.paymentProvider,
      description: input.description
    })
    .select('id')
    .single();
  if (error || !payment) throw new Error('A fizetés nem indítható: ' + error?.message);
  if (input.registrationIds?.length) {
    await db.from('registrations').update({ payment_id: payment.id }).in('id', input.registrationIds);
  }

  const metadata = { payment_id: payment.id, kind: input.kind, ref_id: input.refId, user_id: input.userId };
  const success = `${site.url}${input.successPath}${input.successPath.includes('?') ? '&' : '?'}fizetes=siker`;
  const cancel = `${site.url}${input.cancelPath}${input.cancelPath.includes('?') ? '&' : '?'}fizetes=megszakitva`;

  if (env.paymentProvider === 'stripe') {
    const stripe = getStripe();
    const recurring = input.kind === 'subscription';
    const session = await stripe.checkout.sessions.create({
      mode: recurring ? 'subscription' : 'payment',
      locale: 'hu',
      customer_email: input.email,
      client_reference_id: input.userId,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'huf',
            unit_amount: hufToStripe(input.amountHuf),
            product_data: { name: input.description },
            ...(recurring ? { recurring: { interval: 'month' as const } } : {})
          }
        }
      ],
      metadata,
      ...(recurring ? { subscription_data: { metadata } } : {}),
      ...(input.holdMinutes ? { expires_at: Math.floor(Date.now() / 1000) + Math.max(30, input.holdMinutes) * 60 } : {}),
      success_url: success,
      cancel_url: cancel
    });
    await db.from('payments').update({ provider_ref: session.id }).eq('id', payment.id);
    return session.url!;
  }

  if (env.paymentProvider === 'manual') {
    // Átutalásos fizetés: az admin a Fizetések menüben jelöli fizetettnek.
    await sendEmail({
      to: input.email,
      subject: 'Fizetési tudnivalók',
      heading: 'Köszönjük a jelentkezést!',
      lines: [
        `Tétel: ${input.description}`,
        `Összeg: ${formatHuf(input.amountHuf)}`,
        `Kérjük, a közleménybe írd be ezt az azonosítót: ${payment.id.slice(0, 8).toUpperCase()}`,
        // TODO(ügyfél): bankszámlaszám és kedvezményezett neve
        'Az átutalás beérkezése után e-mailben visszaigazoljuk a jelentkezésedet.'
      ]
    });
    return `${input.successPath}${input.successPath.includes('?') ? '&' : '?'}fizetes=atutalas`;
  }

  throw new Error(`A(z) ${env.paymentProvider} fizetési szolgáltató bekötése még nem készült el.`);
}
