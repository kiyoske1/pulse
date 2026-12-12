-- PULSE database schema for Supabase.
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to re-run: every object is created with "if not exists" / "or replace".

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- New user → profile row
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name) values (new.id, split_part(new.email, '@', 1))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles for update using (id = auth.uid());

-- Users may edit their name and phone, never their admin flag
revoke update on public.profiles from authenticated;
grant update (name, phone) on public.profiles to authenticated;

-- ---------- events (афиша) ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Событие',
  starts_at timestamptz not null,
  place text not null,
  address text,
  price text,
  about text,
  image_url text,
  link text,
  published boolean not null default true,
  created_by uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now()
);

alter table public.events enable row level security;

drop policy if exists "events: public read" on public.events;
create policy "events: public read" on public.events for select using (published or public.is_admin());
drop policy if exists "events: admin write" on public.events;
create policy "events: admin write" on public.events for all using (public.is_admin()) with check (public.is_admin());

create index if not exists events_starts_at on public.events (starts_at);

-- ---------- favorites ----------
create table if not exists public.favorites (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  item_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

alter table public.favorites enable row level security;

drop policy if exists "favorites: own" on public.favorites;
create policy "favorites: own" on public.favorites for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------- service requests (заявки мастерам) ----------
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  pro_id text not null,
  pro_name text not null,
  slot text not null,
  address text not null,
  phone text,
  comment text,
  status text not null default 'new' check (status in ('new', 'accepted', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

alter table public.service_requests enable row level security;

drop policy if exists "requests: insert own" on public.service_requests;
create policy "requests: insert own" on public.service_requests for insert with check (user_id = auth.uid());
drop policy if exists "requests: read own or admin" on public.service_requests;
create policy "requests: read own or admin" on public.service_requests for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "requests: admin or owner update" on public.service_requests;
create policy "requests: admin or owner update" on public.service_requests for update using (user_id = auth.uid() or public.is_admin());

-- ---------- storage for event photos ----------
insert into storage.buckets (id, name, public) values ('event-images', 'event-images', true)
on conflict (id) do nothing;

drop policy if exists "event images: public read" on storage.objects;
create policy "event images: public read" on storage.objects for select using (bucket_id = 'event-images');
drop policy if exists "event images: admin upload" on storage.objects;
create policy "event images: admin upload" on storage.objects for insert with check (bucket_id = 'event-images' and public.is_admin());
drop policy if exists "event images: admin delete" on storage.objects;
create policy "event images: admin delete" on storage.objects for delete using (bucket_id = 'event-images' and public.is_admin());

-- ---------- make yourself admin ----------
-- After you sign in to the app once, run (with your email):
--   update public.profiles set is_admin = true
--   where id = (select id from auth.users where email = 'you@example.com');
