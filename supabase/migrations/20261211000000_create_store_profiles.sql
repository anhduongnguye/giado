create table public.store_profiles (
  slug text primary key,
  name text not null,
  description text not null
);

alter table public.store_profiles enable row level security;

revoke all on table public.store_profiles from anon, authenticated;
grant select (slug, name, description) on public.store_profiles to anon, authenticated;

create policy "Public can read the storefront profile"
  on public.store_profiles
  for select
  to anon, authenticated
  using (slug = 'main');
