create table if not exists public.listings (
  url text primary key,
  title text not null,
  created_at timestamptz default now()
);

alter table public.listings enable row level security;
