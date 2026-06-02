-- Mock payment and security deposit tracking for MVP booking tests.
alter table public.bookings
add column if not exists payment_status text default 'unpaid',
add column if not exists deposit_status text default 'not_collected',
add column if not exists paid_at timestamp,
add column if not exists mock_payment_reference text;

create table if not exists public.payment_records (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  amount numeric,
  payment_type text,
  payment_method text default 'mock',
  status text default 'completed',
  created_at timestamp default now()
);

create index if not exists payment_records_booking_id_idx
on public.payment_records(booking_id);

create index if not exists payment_records_user_id_idx
on public.payment_records(user_id);

create index if not exists payment_records_created_at_idx
on public.payment_records(created_at);

alter table public.payment_records enable row level security;

create policy "Authenticated users can view payment records"
on public.payment_records for select
to authenticated
using (true);

create policy "Authenticated users can insert payment records"
on public.payment_records for insert
to authenticated
with check (auth.uid() = user_id);
