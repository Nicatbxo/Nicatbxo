-- NOVA PARFUM backend blueprint (Supabase PostgreSQL)
-- Run only in a new Supabase project after reviewing the schema.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'customer' check (role in ('customer','partner','admin')),
  partner_status text not null default 'none' check (partner_status in ('none','pending','approved','rejected')),
  promo_code text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  brand text not null,
  name text not null,
  category text not null default 'Unisex',
  price numeric(10,2) not null default 13,
  old_price numeric(10,2),
  volume text not null default '50 ml',
  active boolean not null default true,
  stock integer,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id),
  customer_name text not null,
  phone text not null,
  delivery_address text not null,
  items jsonb not null,
  quantity integer not null check (quantity > 0),
  total numeric(10,2) not null check (total >= 0),
  partner_id uuid references public.profiles(id),
  status text not null default 'new' check (status in ('new','confirmed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.partner_approvals (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.profiles(id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.profiles(id),
  order_id uuid not null references public.orders(id),
  units integer not null check (units > 0),
  amount numeric(10,2) not null check (amount >= 0),
  status text not null default 'pending' check (status in ('pending','payable','paid','reversed')),
  created_at timestamptz not null default now(),
  unique(partner_id, order_id)
);

create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.profiles(id),
  amount numeric(10,2) not null check (amount >= 10),
  status text not null default 'requested' check (status in ('requested','approved','paid','rejected')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.partner_approvals enable row level security;
alter table public.commissions enable row level security;
alter table public.withdrawals enable row level security;

-- Public visitors can only read active catalogue products.
drop policy if exists "active products readable" on public.products;
create policy "active products readable" on public.products for select using (active = true);

-- Users can read/update only their own profile; role changes must be server/admin-only.
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "own profile insert" on public.profiles;
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid() and role = 'customer');
drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid() and role = 'customer');

-- NOTE: orders, commissions, approvals, withdrawals and admin access require server-side
-- Edge Functions with verified JWT + admin role. Do not add public write policies.
