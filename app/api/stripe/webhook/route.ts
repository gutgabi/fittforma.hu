import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { env } from '@/lib/config';
import { getStripe } from '@/lib/stripe';
import { createAdminClient } from '@/lib/supabase/admin';
import { markPaymentPaid, releasePayment } from '@/lib/fulfillment';
import { sendEmail } from '@/lib/email';

export const runtime = 'nodejs';

/**
 * Stripe események. A Stripe Dashboardon ezt az URL-t kell megadni:
 *   https://<domain>/api/stripe/webhook
 * Események: checkout.session.completed, checkout.session.expired, invoice.paid,
 *            invoice.payment_failed, customer.subscription.updated, customer.subscription.deleted
 */
export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const signature = req.headers.get('stripe-signature');
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature || '', env.stripeWebhookSecret);
  } catch {
    return NextResponse.json({ error: 'Érvénytelen aláírás' }, { status: 400 });
  }

  const db = createAdminClient();

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const paymentId = session.metadata?.payment_id;
      if (!paymentId) break;
      if (session.mode === 'subscription' && session.subscription) {
        const sub = await stripe.subscriptions.retrieve(String(session.subscription));
        await markPaymentPaid(paymentId, {
          providerRef: session.id,
          subscriptionRef: sub.id,
          customerRef: String(session.customer || ''),
          periodStart: new Date(sub.current_period_start * 1000).toISOString(),
          periodEnd: new Date(sub.current_period_end * 1000).toISOString()
        });
      } else if (session.payment_status === 'paid') {
        await markPaymentPaid(paymentId, { providerRef: session.id });
      }
      break;
    }

    case 'checkout.session.expired': {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.metadata?.payment_id) await releasePayment(session.metadata.payment_id);
      break;
    }

    case 'invoice.paid': {
      // Havi megújulás: az első számlát a checkout.session.completed már kezelte.
      const invoice = event.data.object as Stripe.Invoice;
      if (invoice.billing_reason === 'subscription_create' || !invoice.subscription) break;
      const { data: sub } = await db
        .from('subscriptions')
        .select('id, user_id, plan:plans(name)')
        .eq('provider_ref', String(invoice.subscription))
        .maybeSingle();
      if (!sub) break;
      const { data: payment } = await db
        .from('payments')
        .insert({
          user_id: sub.user_id,
          kind: 'subscription',
          ref_id: sub.id,
          amount_huf: Math.round((invoice.amount_paid || 0) / 100),
          status: 'pending',
          provider: 'stripe',
          provider_ref: invoice.id,
          description: 'FittForma havi tagság – megújítás'
        })
        .select('id')
        .single();
      const period = invoice.lines.data[0]?.period;
      if (payment) {
        await markPaymentPaid(payment.id, {
          periodStart: period?.start ? new Date(period.start * 1000).toISOString() : undefined,
          periodEnd: period?.end ? new Date(period.end * 1000).toISOString() : undefined
        });
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      if (!invoice.subscription) break;
      const { data: sub } = await db
        .from('subscriptions')
        .update({ status: 'past_due', updated_at: new Date().toISOString() })
        .eq('provider_ref', String(invoice.subscription))
        .select('user_id')
        .maybeSingle();
      if (sub && invoice.customer_email) {
        await sendEmail({
          to: invoice.customer_email,
          subject: 'Sikertelen tagsági díj levonás',
          heading: 'Nem sikerült megújítani a tagságodat',
          lines: ['A kártyádról nem sikerült levonni a havi díjat. Kérjük, ellenőrizd a kártyádat; a Stripe néhány nap múlva újra megpróbálja.']
        });
      }
      break;
    }

    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription;
      const status =
        event.type === 'customer.subscription.deleted' || sub.status === 'canceled'
          ? 'canceled'
          : sub.status === 'past_due' || sub.status === 'unpaid'
            ? 'past_due'
            : sub.status === 'active' || sub.status === 'trialing'
              ? 'active'
              : null;
      await db
        .from('subscriptions')
        .update({
          ...(status ? { status } : {}),
          cancel_at_period_end: sub.cancel_at_period_end,
          current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
          current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
          ...(status === 'canceled' ? { canceled_at: new Date().toISOString() } : {}),
          updated_at: new Date().toISOString()
        })
        .eq('provider_ref', sub.id);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
