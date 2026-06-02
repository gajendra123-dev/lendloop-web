-- LendLoop MVP Supabase schema
-- Run this in the Supabase SQL editor for the first backend version.

create extension if not exists "pgcrypto";

-- User profile data connected to Supabase Auth users.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text,
  location text,
  rating numeric default 0,
  created_at timestamp default now()
);

comment on table public.profiles is
  'Public LendLoop user profiles for borrowers, lenders, and users who do both.';

-- Items listed by lenders for borrowing.
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete cascade,
  title text,
  category text,
  location text,
  daily_price numeric,
  deposit numeric,
  condition text,
  description text,
  status text default 'pending',
  created_at timestamp default now()
);

comment on table public.items is
  'LendLoop item listings submitted by lenders and reviewed before publishing.';

-- Borrow requests and booking records for listed items.
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references public.items(id) on delete cascade,
  borrower_id uuid references public.profiles(id) on delete cascade,
  start_date date,
  end_date date,
  borrower_note text,
  pickup_option text,
  rental_cost numeric,
  platform_fee numeric,
  deposit numeric,
  total_payable numeric,
  status text default 'pending',
  created_at timestamp default now()
);

comment on table public.bookings is
  'Borrow requests and booking lifecycle records, including mock pricing fields.';

-- Reviews left after completed bookings.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete cascade,
  reviewer_id uuid references public.profiles(id) on delete cascade,
  reviewee_id uuid references public.profiles(id) on delete cascade,
  rating numeric,
  comment text,
  created_at timestamp default now()
);

comment on table public.reviews is
  'Two-way reviews between borrowers and lenders after a booking is completed.';

-- Indexes for common marketplace queries.
create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists profiles_location_idx on public.profiles(location);

create index if not exists items_owner_id_idx on public.items(owner_id);
create index if not exists items_category_idx on public.items(category);
create index if not exists items_location_idx on public.items(location);
create index if not exists items_status_idx on public.items(status);
create index if not exists items_created_at_idx on public.items(created_at desc);

create index if not exists bookings_item_id_idx on public.bookings(item_id);
create index if not exists bookings_borrower_id_idx on public.bookings(borrower_id);
create index if not exists bookings_status_idx on public.bookings(status);
create index if not exists bookings_start_date_idx on public.bookings(start_date);

create index if not exists reviews_booking_id_idx on public.reviews(booking_id);
create index if not exists reviews_reviewer_id_idx on public.reviews(reviewer_id);
create index if not exists reviews_reviewee_id_idx on public.reviews(reviewee_id);

-- Enable Row Level Security.
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;

-- Profiles: authenticated users can view profiles and manage their own profile.
create policy "Authenticated users can view profiles"
on public.profiles for select
to authenticated
using (true);

create policy "Users can insert their own profile"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

-- Items: authenticated users can view items; lenders manage their own items.
create policy "Authenticated users can view items"
on public.items for select
to authenticated
using (true);

create policy "Owners can insert their own items"
on public.items for insert
to authenticated
with check (auth.uid() = owner_id);

create policy "Owners can update their own items"
on public.items for update
to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

-- Bookings: borrowers can create bookings; borrowers and item owners can view/update related bookings.
create policy "Borrowers can create their own bookings"
on public.bookings for insert
to authenticated
with check (auth.uid() = borrower_id);

create policy "Borrowers and owners can view related bookings"
on public.bookings for select
to authenticated
using (
  auth.uid() = borrower_id
  or exists (
    select 1
    from public.items
    where items.id = bookings.item_id
      and items.owner_id = auth.uid()
  )
);

create policy "Borrowers and owners can update related bookings"
on public.bookings for update
to authenticated
using (
  auth.uid() = borrower_id
  or exists (
    select 1
    from public.items
    where items.id = bookings.item_id
      and items.owner_id = auth.uid()
  )
)
with check (
  auth.uid() = borrower_id
  or exists (
    select 1
    from public.items
    where items.id = bookings.item_id
      and items.owner_id = auth.uid()
  )
);

-- Reviews: authenticated users can view reviews and create reviews about bookings they participated in.
create policy "Authenticated users can view reviews"
on public.reviews for select
to authenticated
using (true);

create policy "Booking participants can create reviews"
on public.reviews for insert
to authenticated
with check (
  auth.uid() = reviewer_id
  and exists (
    select 1
    from public.bookings
    left join public.items on items.id = bookings.item_id
    where bookings.id = reviews.booking_id
      and (
        bookings.borrower_id = auth.uid()
        or items.owner_id = auth.uid()
      )
  )
);
