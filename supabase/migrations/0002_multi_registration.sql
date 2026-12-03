-- Több alkalomra egyszerre jelentkezés egyetlen fizetéssel
alter table public.registrations add column payment_id uuid references public.payments (id) on delete set null;
create index registrations_payment_idx on public.registrations (payment_id);

alter table public.payments drop constraint payments_kind_check;
alter table public.payments add constraint payments_kind_check
  check (kind in ('subscription', 'registration', 'registrations', 'booking'));
