import 'server-only';
import Stripe from 'stripe';
import { env } from '@/lib/config';

let client: Stripe | null = null;

export function getStripe(): Stripe {
  if (!env.stripeSecretKey) throw new Error('Hiányzik a STRIPE_SECRET_KEY.');
  if (!client) client = new Stripe(env.stripeSecretKey);
  return client;
}

/** A Stripe a forintot két tizedesjeggyel kezeli: 8 000 Ft = 800000. */
export const hufToStripe = (huf: number) => Math.round(huf * 100);
