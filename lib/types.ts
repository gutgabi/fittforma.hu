export type Pillar = 'sport' | 'coaching';

export type ProgramType =
  | 'csoportos_torna'
  | 'online_torna'
  | 'sportegyesulet'
  | 'tabor'
  | 'esemeny'
  | 'workshop'
  | 'trening'
  | 'kepzes'
  | 'akademia'
  | 'mentorprogram'
  | 'ujrakezdes';

export const programTypeLabels: Record<ProgramType, string> = {
  csoportos_torna: 'Csoportos torna',
  online_torna: 'Online torna',
  sportegyesulet: 'Sportegyesület',
  tabor: 'Tábor',
  esemeny: 'Közösségi esemény',
  workshop: 'Workshop',
  trening: 'Tréning',
  kepzes: 'Képzés',
  akademia: 'Akadémia',
  mentorprogram: 'Mentorprogram',
  ujrakezdes: 'Újrakezdés nőknek'
};

export const sportTypes: ProgramType[] = ['csoportos_torna', 'online_torna', 'sportegyesulet', 'tabor', 'esemeny'];
export const coachingTypes: ProgramType[] = ['workshop', 'trening', 'kepzes', 'akademia', 'mentorprogram', 'ujrakezdes'];

export interface Program {
  id: string;
  slug: string;
  pillar: Pillar;
  type: ProgramType;
  title: string;
  subtitle: string | null;
  description: string | null;
  image_url: string | null;
  price_huf: number | null;
  price_note: string | null;
  capacity: number | null;
  location: string | null;
  is_online: boolean;
  registration_open: boolean;
  is_published: boolean;
  sort: number;
}

export interface Session {
  id: string;
  program_id: string;
  starts_at: string;
  ends_at: string | null;
  location: string | null;
  capacity: number | null;
  is_cancelled: boolean;
  notes: string | null;
  program?: Program;
  confirmed_count?: number;
}

export interface Plan {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price_huf: number;
  interval: 'month';
  includes_videos: boolean;
  includes_live: boolean;
  is_active: boolean;
}

export type SubscriptionStatus = 'pending' | 'active' | 'past_due' | 'canceled' | 'expired';

export interface Subscription {
  id: string;
  user_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  provider: string | null;
  provider_ref: string | null;
  started_at?: string | null;
  current_period_start?: string | null;
  canceled_at?: string | null;
  created_at?: string;
  plan?: Plan;
}

export type RegistrationStatus = 'pending_payment' | 'confirmed' | 'cancelled' | 'waitlist';

export interface Registration {
  id: string;
  user_id: string;
  program_id: string;
  session_id: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  note: string | null;
  status: RegistrationStatus;
  created_at: string;
  program?: Program;
  session?: Session | null;
}

export interface CoachingService {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  duration_min: number;
  price_huf: number | null;
  online_available: boolean;
  in_person_available: boolean;
  is_active: boolean;
}

export interface CoachingSlot {
  id: string;
  starts_at: string;
  ends_at: string;
  mode: 'online' | 'szemelyes' | 'mindketto';
  is_booked: boolean;
}

export interface Booking {
  id: string;
  user_id: string;
  slot_id: string;
  service_id: string;
  mode: 'online' | 'szemelyes';
  status: 'pending_payment' | 'confirmed' | 'cancelled';
  note: string | null;
  created_at: string;
  slot?: CoachingSlot;
  service?: CoachingService;
}

export interface Payment {
  id: string;
  user_id: string | null;
  kind: 'subscription' | 'registration' | 'booking';
  ref_id: string;
  amount_huf: number;
  status: 'pending' | 'paid' | 'failed' | 'refunded';
  provider: string;
  provider_ref: string | null;
  invoice_number: string | null;
  invoice_url: string | null;
  description: string | null;
  created_at: string;
  paid_at: string | null;
}

export interface VideoCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  accent: 'lime' | 'turquoise';
  sort: number;
}

export interface Chapter {
  time: string;
  label: string;
}

export interface Video {
  id: string;
  title: string;
  category_id: string | null;
  duration_min: number;
  level: string | null;
  equipment: string | null;
  recorded_at: string | null;
  bunny_video_id: string | null;
  thumbnail_url: string | null;
  thumb_position: string | null;
  short_desc: string | null;
  description: string | null;
  chapters: Chapter[];
  is_published: boolean;
  is_featured: boolean;
  category?: VideoCategory | null;
}

export interface Material {
  id: string;
  program_id: string;
  title: string;
  kind: 'file' | 'video' | 'link';
  storage_path: string | null;
  url: string | null;
  bunny_video_id: string | null;
  sort: number;
  created_at: string;
}

export interface Testimonial {
  id: string;
  author: string;
  location: string | null;
  quote: string;
}

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  fb_name: string | null;
  role: 'member' | 'admin';
  newsletter: boolean;
}

export const statusLabels: Record<string, [string, string]> = {
  confirmed: ['Visszaigazolva', 'status-chip--active'],
  pending_payment: ['Fizetésre vár', 'status-chip--pending'],
  waitlist: ['Várólista', 'status-chip--pending'],
  cancelled: ['Lemondva', 'status-chip--inactive'],
  active: ['Aktív', 'status-chip--active'],
  past_due: ['Fizetés elmaradt', 'status-chip--pending'],
  pending: ['Függőben', 'status-chip--pending'],
  canceled: ['Lemondva', 'status-chip--inactive'],
  expired: ['Lejárt', 'status-chip--inactive'],
  paid: ['Fizetve', 'status-chip--active'],
  failed: ['Sikertelen', 'status-chip--inactive'],
  refunded: ['Visszatérítve', 'status-chip--inactive']
};
