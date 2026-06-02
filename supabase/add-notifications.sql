-- User notifications for account, item, booking, payment, return, and review updates.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text,
  message text,
  type text,
  is_read boolean default false,
  created_at timestamp default now()
);

create index if not exists notifications_user_id_idx
on public.notifications(user_id);

create index if not exists notifications_is_read_idx
on public.notifications(is_read);

create index if not exists notifications_created_at_idx
on public.notifications(created_at);

alter table public.notifications enable row level security;

create policy "Users can view their notifications"
on public.notifications for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can update their notifications"
on public.notifications for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Authenticated users can create notifications"
on public.notifications for insert
to authenticated
with check (true);
