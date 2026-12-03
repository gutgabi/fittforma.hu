// Ügyféllista: a tagság állapotának emberi nyelvű összefoglalása
export interface CustomerRow {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  fb_name: string | null;
  role: 'member' | 'admin';
  newsletter: boolean;
  created_at: string;
  subscription_id: string | null;
  subscription_status: string | null;
  subscription_started_at: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean | null;
  subscription_provider: string | null;
  registrations_count: number;
  bookings_count: number;
  total_paid_huf: number;
}

export type MembershipState = 'aktiv' | 'lejar' | 'lemondva' | 'lejart' | 'nincs';

export function membership(row: Pick<CustomerRow, 'subscription_status' | 'current_period_end' | 'cancel_at_period_end' | 'subscription_provider'>) {
  const end = row.current_period_end ? new Date(row.current_period_end) : null;
  const daysLeft = end ? Math.ceil((end.getTime() - Date.now()) / 86400000) : null;
  const live = row.subscription_status && ['active', 'past_due'].includes(row.subscription_status) && (daysLeft == null || daysLeft >= 0);
  let state: MembershipState = 'nincs';
  if (!row.subscription_status) state = 'nincs';
  else if (!live) state = 'lejart';
  else if (row.cancel_at_period_end) state = 'lemondva';
  else if (daysLeft != null && daysLeft <= 7 && row.subscription_provider !== 'stripe') state = 'lejar';
  else state = 'aktiv';
  const renewal = !live
    ? '—'
    : row.cancel_at_period_end
      ? 'nem újul meg'
      : row.subscription_provider === 'stripe'
        ? 'automatikusan megújul'
        : 'kézi hosszabbítás kell';
  return { state, daysLeft, renewal, pastDue: row.subscription_status === 'past_due' };
}

export const membershipLabels: Record<MembershipState, [string, string]> = {
  aktiv: ['Aktív tag', 'status-chip--active'],
  lejar: ['Hamarosan lejár', 'status-chip--pending'],
  lemondva: ['Lemondva, még él', 'status-chip--pending'],
  lejart: ['Lejárt', 'status-chip--inactive'],
  nincs: ['Nincs tagság', 'status-chip--inactive']
};
