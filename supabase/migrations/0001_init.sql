-- FittForma / Gut Gabi platform – kezdő séma
-- Futtatás: Supabase SQL Editorban, vagy `supabase db push`.

create extension if not exists "pgcrypto";

-- ============================================================
-- Profilok és szerepkörök
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  phone text,
  fb_name text,
  role text not null default 'member' check (role in ('member', 'admin')),
  newsletter boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, newsletter)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    coalesce((new.raw_user_meta_data ->> 'newsletter')::boolean, false)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- A felhasználó nem emelheti magát adminná.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ============================================================
-- Tagság
-- ============================================================
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  price_huf integer not null check (price_huf >= 0),
  interval text not null default 'month' check (interval in ('month')),
  includes_videos boolean not null default true,
  includes_live boolean not null default true,
  stripe_price_id text,
  is_active boolean not null default true,
  sort integer not null default 0
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.plans (id),
  status text not null default 'pending'
    check (status in ('pending', 'active', 'past_due', 'canceled', 'expired')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  provider text,
  provider_ref text,
  provider_customer text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index subscriptions_user_idx on public.subscriptions (user_id);
create unique index subscriptions_provider_ref_idx on public.subscriptions (provider_ref) where provider_ref is not null;

create or replace function public.has_active_subscription(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.subscriptions
    where user_id = uid
      and status in ('active', 'past_due')
      and (current_period_end is null or current_period_end > now())
  );
$$;

-- ============================================================
-- Programok (minden, amire jelentkezni lehet) és időpontjaik
-- ============================================================
create table public.programs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  pillar text not null check (pillar in ('sport', 'coaching')),
  type text not null check (type in (
    'csoportos_torna', 'online_torna', 'sportegyesulet', 'tabor', 'esemeny',
    'workshop', 'trening', 'kepzes', 'akademia', 'mentorprogram', 'ujrakezdes')),
  title text not null,
  subtitle text,
  description text,
  image_url text,
  price_huf integer check (price_huf is null or price_huf >= 0),
  price_note text,
  capacity integer check (capacity is null or capacity > 0),
  location text,
  is_online boolean not null default false,
  registration_open boolean not null default true,
  is_published boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text,
  capacity integer check (capacity is null or capacity > 0),
  is_cancelled boolean not null default false,
  notes text,
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index sessions_starts_idx on public.sessions (starts_at);
create index sessions_program_idx on public.sessions (program_id);

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  program_id uuid not null references public.programs (id) on delete cascade,
  session_id uuid references public.sessions (id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  note text,
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'confirmed', 'cancelled', 'waitlist')),
  created_at timestamptz not null default now()
);
create index registrations_user_idx on public.registrations (user_id);
create index registrations_program_idx on public.registrations (program_id);
create unique index registrations_unique_active
  on public.registrations (user_id, program_id, coalesce(session_id, '00000000-0000-0000-0000-000000000000'::uuid))
  where status in ('pending_payment', 'confirmed', 'waitlist');

-- Megerősített létszám egy alkalomra (vagy időpont nélküli programra)
create or replace function public.confirmed_count(p_program uuid, p_session uuid)
returns integer
language sql
stable
security definer set search_path = public
as $$
  select count(*)::int from public.registrations
  where program_id = p_program
    and status in ('confirmed', 'pending_payment')
    and session_id is not distinct from p_session;
$$;

-- ============================================================
-- Coaching időpontfoglalás
-- ============================================================
create table public.coaching_services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  duration_min integer not null default 60,
  price_huf integer check (price_huf is null or price_huf >= 0),
  online_available boolean not null default true,
  in_person_available boolean not null default true,
  is_active boolean not null default true,
  sort integer not null default 0
);

create table public.coaching_slots (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  mode text not null default 'mindketto' check (mode in ('online', 'szemelyes', 'mindketto')),
  is_booked boolean not null default false,
  created_at timestamptz not null default now()
);
create index coaching_slots_starts_idx on public.coaching_slots (starts_at);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  slot_id uuid not null references public.coaching_slots (id) on delete cascade,
  service_id uuid not null references public.coaching_services (id),
  mode text not null check (mode in ('online', 'szemelyes')),
  status text not null default 'pending_payment' check (status in ('pending_payment', 'confirmed', 'cancelled')),
  note text,
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index bookings_slot_active on public.bookings (slot_id) where status in ('pending_payment', 'confirmed');

-- ============================================================
-- Fizetések és számlák
-- ============================================================
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  kind text not null check (kind in ('subscription', 'registration', 'booking')),
  ref_id uuid not null,
  amount_huf integer not null check (amount_huf >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  provider text not null,
  provider_ref text,
  description text,
  invoice_number text,
  invoice_url text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index payments_user_idx on public.payments (user_id);
create unique index payments_provider_ref_idx on public.payments (provider, provider_ref) where provider_ref is not null;

-- ============================================================
-- Videótár
-- ============================================================
create table public.video_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  accent text not null default 'lime' check (accent in ('lime', 'turquoise')),
  sort integer not null default 0
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category_id uuid references public.video_categories (id) on delete set null,
  duration_min integer not null default 0,
  level text,
  equipment text,
  recorded_at date,
  bunny_video_id text,
  thumbnail_url text,
  thumb_position text,
  short_desc text,
  description text,
  chapters jsonb not null default '[]'::jsonb,
  is_published boolean not null default false,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  video_id uuid not null references public.videos (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

-- ============================================================
-- Képzési anyagok
-- ============================================================
create table public.materials (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.programs (id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('file', 'video', 'link')),
  storage_path text,
  url text,
  bunny_video_id text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create or replace function public.has_program_access(p_program uuid, uid uuid default auth.uid())
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.registrations
    where user_id = uid and program_id = p_program and status = 'confirmed'
  );
$$;

-- ============================================================
-- Tartalom és üzenetek
-- ============================================================
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  location text,
  quote text not null,
  is_published boolean not null default true,
  sort integer not null default 0
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  topic text,
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  email text primary key,
  consent_text text not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Sorszintű jogosultságok (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.programs enable row level security;
alter table public.sessions enable row level security;
alter table public.registrations enable row level security;
alter table public.coaching_services enable row level security;
alter table public.coaching_slots enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.video_categories enable row level security;
alter table public.videos enable row level security;
alter table public.favorites enable row level security;
alter table public.materials enable row level security;
alter table public.testimonials enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Profil: saját olvasás/módosítás, admin mindent
create policy "profil saját olvasás" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profil saját módosítás" on public.profiles for update using (id = auth.uid() or public.is_admin());

-- Nyilvános tartalom: bárki olvashatja, csak admin írhatja
create policy "csomagok olvasás" on public.plans for select using (is_active or public.is_admin());
create policy "csomagok admin" on public.plans for all using (public.is_admin()) with check (public.is_admin());

create policy "programok olvasás" on public.programs for select using (is_published or public.is_admin());
create policy "programok admin" on public.programs for all using (public.is_admin()) with check (public.is_admin());

create policy "alkalmak olvasás" on public.sessions for select using (
  public.is_admin() or exists (select 1 from public.programs p where p.id = program_id and p.is_published)
);
create policy "alkalmak admin" on public.sessions for all using (public.is_admin()) with check (public.is_admin());

create policy "coaching szolgáltatás olvasás" on public.coaching_services for select using (is_active or public.is_admin());
create policy "coaching szolgáltatás admin" on public.coaching_services for all using (public.is_admin()) with check (public.is_admin());

create policy "coaching sávok olvasás" on public.coaching_slots for select using (true);
create policy "coaching sávok admin" on public.coaching_slots for all using (public.is_admin()) with check (public.is_admin());

create policy "kategóriák olvasás" on public.video_categories for select using (true);
create policy "kategóriák admin" on public.video_categories for all using (public.is_admin()) with check (public.is_admin());

create policy "vélemények olvasás" on public.testimonials for select using (is_published or public.is_admin());
create policy "vélemények admin" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());

-- Videók: csak aktív előfizetéssel (vagy admin)
create policy "videók tagoknak" on public.videos for select using (
  public.is_admin() or (is_published and public.has_active_subscription())
);
create policy "videók admin" on public.videos for all using (public.is_admin()) with check (public.is_admin());

-- Saját adatok: tagság, jelentkezés, foglalás, fizetés (írás a szerveren, service role-lal)
create policy "tagság saját" on public.subscriptions for select using (user_id = auth.uid() or public.is_admin());
create policy "tagság admin" on public.subscriptions for all using (public.is_admin()) with check (public.is_admin());

create policy "jelentkezés saját" on public.registrations for select using (user_id = auth.uid() or public.is_admin());
create policy "jelentkezés admin" on public.registrations for all using (public.is_admin()) with check (public.is_admin());

create policy "foglalás saját" on public.bookings for select using (user_id = auth.uid() or public.is_admin());
create policy "foglalás admin" on public.bookings for all using (public.is_admin()) with check (public.is_admin());

create policy "fizetés saját" on public.payments for select using (user_id = auth.uid() or public.is_admin());
create policy "fizetés admin" on public.payments for all using (public.is_admin()) with check (public.is_admin());

create policy "kedvencek saját" on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Képzési anyagok: csak megerősített jelentkezőknek
create policy "anyagok jelentkezőknek" on public.materials for select using (
  public.is_admin() or public.has_program_access(program_id)
);
create policy "anyagok admin" on public.materials for all using (public.is_admin()) with check (public.is_admin());

-- Üzenetek és hírlevél: csak admin olvassa (beírás a szerveren történik)
create policy "üzenetek admin" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());
create policy "hírlevél admin" on public.newsletter_subscribers for all using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- Tárhely a képzési anyagoknak (privát; letöltés aláírt linkkel)
-- ============================================================
insert into storage.buckets (id, name, public) values ('materials', 'materials', false)
on conflict (id) do nothing;

create policy "anyagok fájl admin" on storage.objects for all
  using (bucket_id = 'materials' and public.is_admin())
  with check (bucket_id = 'materials' and public.is_admin());
