-- Run this SQL in your Supabase SQL Editor or via "Run on Supabase" in the Database panel.

create table if not exists listings (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  price        numeric(12, 2) not null default 0,
  description  text not null default '',
  status       text not null default 'published' check (status in ('published', 'draft')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Auto-update updated_at on row changes
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists listings_updated_at on listings;
create trigger listings_updated_at
  before update on listings
  for each row execute function update_updated_at();

-- Enable Row Level Security
alter table listings enable row level security;

-- Allow anon to read published listings
create policy "anon_select_published"
  on listings for select
  to anon
  using (status = 'published');

-- Allow anon to read all listings (needed for admin panel with anon key)
-- In production, replace anon with an authenticated role / service role key
create policy "anon_select_all"
  on listings for select
  to anon
  using (true);

-- Allow anon to insert (for demo; restrict in production)
create policy "anon_insert"
  on listings for insert
  to anon
  with check (true);

-- Allow anon to update (for demo; restrict in production)
create policy "anon_update"
  on listings for update
  to anon
  using (true)
  with check (true);

-- Allow anon to delete (for demo; restrict in production)
create policy "anon_delete"
  on listings for delete
  to anon
  using (true);

-- Seed a few sample listings
insert into listings (title, price, description, status) values
  ('2021 Toyota Camry SE', 25000, 'Low mileage, one owner, excellent condition. Sunroof, backup camera, lane assist. 38,000 miles.', 'published'),
  ('2019 Honda Civic LX', 18500, 'Clean title, regular service history. Apple CarPlay, heated seats, 52,000 miles.', 'published'),
  ('2022 Ford F-150 XLT', 42000, 'V8 engine, 4WD, tow package, bed liner. Only 21,000 miles. Like new.', 'published'),
  ('2020 Chevrolet Equinox', 22000, 'AWD, leather interior, remote start, heated mirrors. 44,000 miles.', 'draft');
