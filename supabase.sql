-- =========================================================
-- Blood Donation App — Schema v3
-- Adds: camp registrations, donation history.
-- Idempotent: safe to run on an existing v2 install.
-- =========================================================

do $$ begin
  create type public.user_role as enum ('donor', 'seeker', 'admin');
exception when duplicate_object then null; end $$;

-- ---- USERS ----
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  blood_group text,
  phone text,
  city text,
  role public.user_role not null default 'donor',
  created_at timestamptz not null default now()
);
alter table public.users add column if not exists role public.user_role not null default 'donor';

-- ---- BLOOD REQUESTS ----
create table if not exists public.blood_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  patient_name text not null,
  blood_group text not null,
  hospital_name text not null,
  city text not null,
  contact_number text not null,
  created_at timestamptz not null default now()
);

-- ---- BLOOD CAMPS ----
create table if not exists public.blood_camps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organizer text,
  address text not null,
  city text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  contact_number text,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---- CAMP REGISTRATIONS (new) ----
create table if not exists public.camp_registrations (
  id uuid primary key default gen_random_uuid(),
  camp_id uuid not null references public.blood_camps(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (camp_id, user_id)
);
create index if not exists camp_registrations_camp_idx on public.camp_registrations(camp_id);

-- ---- DONATIONS (new) ----
-- One row per donation a donor logs against a seeker or a request.
create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid references auth.users(id) on delete set null,  -- seeker
  request_id uuid references public.blood_requests(id) on delete set null,
  recipient_name text,            -- snapshot for history even if user/request deleted
  blood_group text,
  city text,
  note text,
  donated_at timestamptz not null default now()
);
create index if not exists donations_donor_idx on public.donations(donor_id);

-- =========================================================
-- RLS
-- =========================================================
alter table public.users enable row level security;
alter table public.blood_requests enable row level security;
alter table public.blood_camps enable row level security;
alter table public.camp_registrations enable row level security;
alter table public.donations enable row level security;

create or replace function public.is_admin(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.users where id = uid and role = 'admin');
$$;

-- USERS
drop policy if exists "users read all" on public.users;
drop policy if exists "users insert own" on public.users;
drop policy if exists "users update own" on public.users;
drop policy if exists "users update own or admin" on public.users;
create policy "users read all"        on public.users for select to authenticated using (true);
create policy "users insert own"      on public.users for insert to authenticated with check (auth.uid() = id);
create policy "users update own or admin" on public.users for update to authenticated
  using (auth.uid() = id or public.is_admin(auth.uid()));

-- BLOOD REQUESTS
drop policy if exists "requests read all" on public.blood_requests;
drop policy if exists "requests insert own" on public.blood_requests;
drop policy if exists "requests update own" on public.blood_requests;
drop policy if exists "requests update own or admin" on public.blood_requests;
drop policy if exists "requests delete own" on public.blood_requests;
drop policy if exists "requests delete own or admin" on public.blood_requests;
create policy "requests read all"    on public.blood_requests for select to authenticated using (true);
create policy "requests insert own"  on public.blood_requests for insert to authenticated with check (auth.uid() = user_id);
create policy "requests update own or admin" on public.blood_requests for update to authenticated
  using (auth.uid() = user_id or public.is_admin(auth.uid()));
create policy "requests delete own or admin" on public.blood_requests for delete to authenticated
  using (auth.uid() = user_id or public.is_admin(auth.uid()));

-- BLOOD CAMPS  (admin CRUD; everyone reads)
drop policy if exists "camps read all"     on public.blood_camps;
drop policy if exists "camps admin write"  on public.blood_camps;
drop policy if exists "camps admin update" on public.blood_camps;
drop policy if exists "camps admin delete" on public.blood_camps;
create policy "camps read all"     on public.blood_camps for select to authenticated using (true);
create policy "camps admin write"  on public.blood_camps for insert to authenticated with check (public.is_admin(auth.uid()));
create policy "camps admin update" on public.blood_camps for update to authenticated using (public.is_admin(auth.uid()));
create policy "camps admin delete" on public.blood_camps for delete to authenticated using (public.is_admin(auth.uid()));

-- CAMP REGISTRATIONS  (everyone reads counts; users manage their own row)
drop policy if exists "camp_regs read all"   on public.camp_registrations;
drop policy if exists "camp_regs insert own" on public.camp_registrations;
drop policy if exists "camp_regs delete own" on public.camp_registrations;
create policy "camp_regs read all"   on public.camp_registrations for select to authenticated using (true);
create policy "camp_regs insert own" on public.camp_registrations for insert to authenticated with check (auth.uid() = user_id);
create policy "camp_regs delete own" on public.camp_registrations for delete to authenticated
  using (auth.uid() = user_id or public.is_admin(auth.uid()));

-- DONATIONS  (donor-only visibility + insert; admin can read all)
drop policy if exists "donations read own"   on public.donations;
drop policy if exists "donations insert own" on public.donations;
drop policy if exists "donations delete own" on public.donations;
create policy "donations read own"   on public.donations for select to authenticated
  using (auth.uid() = donor_id or public.is_admin(auth.uid()));
create policy "donations insert own" on public.donations for insert to authenticated with check (auth.uid() = donor_id);
create policy "donations delete own" on public.donations for delete to authenticated
  using (auth.uid() = donor_id);

-- =========================================================
-- New-user trigger (unchanged from v2)
-- =========================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_role public.user_role;
begin
  begin
    v_role := coalesce(nullif(meta->>'role',''), 'donor')::public.user_role;
  exception when others then v_role := 'donor'; end;

  insert into public.users (id, full_name, email, blood_group, phone, city, role)
  values (new.id,
    coalesce(meta->>'full_name',''),
    new.email,
    coalesce(meta->>'blood_group',''),
    coalesce(meta->>'phone',''),
    coalesce(meta->>'city',''),
    v_role)
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users for each row execute function public.handle_new_user();

-- Promote admin manually:
--   update public.users set role = 'admin' where email = 'you@example.com';
