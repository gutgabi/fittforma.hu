-- Részletes ügyfélkezelés: tagsági időszakok, admin jegyzetek, lejárati emlékeztetők

alter table public.subscriptions
  add column started_at timestamptz,
  add column current_period_start timestamptz,
  add column canceled_at timestamptz,
  add column expiry_reminder_sent_at timestamptz,
  add column admin_note text;

-- A már aktív tagságoknál a kezdet a létrehozás ideje
update public.subscriptions set started_at = created_at where started_at is null and status in ('active', 'past_due', 'canceled', 'expired');

create table public.customer_notes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  body text not null,
  created_at timestamptz not null default now()
);
create index customer_notes_customer_idx on public.customer_notes (customer_id);
alter table public.customer_notes enable row level security;
create policy "ügyfél jegyzet admin" on public.customer_notes for all using (public.is_admin()) with check (public.is_admin());

-- Ügyfél-áttekintő nézet az adminnak: egy sor ügyfelenként, a legfrissebb tagsággal és számlálókkal
create or replace view public.admin_customers
with (security_invoker = true)
as
select
  p.id,
  p.full_name,
  p.email,
  p.phone,
  p.fb_name,
  p.role,
  p.newsletter,
  p.created_at,
  s.id as subscription_id,
  s.status as subscription_status,
  s.started_at as subscription_started_at,
  s.current_period_start,
  s.current_period_end,
  s.cancel_at_period_end,
  s.provider as subscription_provider,
  (select count(*) from public.registrations r where r.user_id = p.id and r.status = 'confirmed') as registrations_count,
  (select count(*) from public.bookings b where b.user_id = p.id and b.status = 'confirmed') as bookings_count,
  (select coalesce(sum(pay.amount_huf), 0) from public.payments pay where pay.user_id = p.id and pay.status = 'paid') as total_paid_huf
from public.profiles p
left join lateral (
  select * from public.subscriptions x
  where x.user_id = p.id and x.status <> 'pending'
  order by coalesce(x.current_period_end, x.created_at) desc
  limit 1
) s on true;

grant select on public.admin_customers to authenticated;
