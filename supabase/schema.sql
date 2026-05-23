create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  phone text,
  provider text,
  created_at timestamptz default now()
);

create table if not exists settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade unique,
  email_alerts boolean default true,
  push_alerts boolean default false,
  dark_mode boolean default false,
  auto_categorize boolean default true,
  currency text default 'INR',
  updated_at timestamptz default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  merchant text,
  category text,
  amount numeric,
  type text,
  date timestamptz,
  payment_mode text,
  upi_id text,
  account_id text,
  anomaly_score int,
  ai_confidence int,
  is_recurring boolean,
  note text,
  source text,
  created_at timestamptz default now()
);

create index if not exists transactions_user_id_idx on transactions(user_id);
create index if not exists transactions_date_idx on transactions(date desc);

-- NOTE: For demo purposes, RLS is disabled. Enable and configure policies before production use.
alter table profiles disable row level security;
alter table settings disable row level security;
alter table transactions disable row level security;
