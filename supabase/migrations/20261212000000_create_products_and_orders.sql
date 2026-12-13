create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) <= 120 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(btrim(name)) between 1 and 200),
  summary text not null default '',
  description text not null default '',
  price integer not null check (price > 0),
  image text check (image ~ '^(/images/products/|https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/product-images/)([a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(png|jpe?g|webp|avif)$'),
  image_alt text not null default '',
  features text[] not null default '{}',
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
revoke all on table public.products from public, anon, authenticated, service_role;
grant select (slug, name, summary, description, price, image, image_alt, features, is_active, created_at)
  on public.products to anon, authenticated;
grant select on public.products to service_role;

create policy "Visitors can read active products"
  on public.products for select to anon, authenticated using (is_active);

create table public.orders (
  id uuid primary key,
  code text not null unique default ('GD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 16))),
  product_id uuid not null references public.products (id),
  product_slug text not null,
  product_name text not null,
  unit_price integer not null check (unit_price > 0),
  quantity integer not null check (quantity > 0),
  total bigint generated always as (unit_price::bigint * quantity) stored,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 100),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  address text not null check (char_length(btrim(address)) between 1 and 300),
  created_at timestamptz not null default now(),
  constraint orders_total_safe check (total <= 9007199254740991)
);

create index orders_product_id_idx on public.orders (product_id);

alter table public.orders enable row level security;
revoke all on table public.orders from public, anon, authenticated, service_role;
grant select, insert on public.orders to service_role;

create function public.place_order(
  request_id uuid,
  requested_slug text,
  requested_quantity integer,
  recipient_name text,
  recipient_phone text,
  delivery_address text
)
returns table (code text, product_name text, quantity integer, total bigint)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  item public.products%rowtype;
  saved public.orders%rowtype;
begin
  select o.* into saved from public.orders as o where o.id = request_id;

  if not found then
    select p.* into item from public.products as p
    where p.slug = requested_slug and p.is_active;

    if not found then
      raise sqlstate 'PT404' using message = 'Product not found';
    end if;

    if item.price::bigint * requested_quantity > 9007199254740991 then
      raise sqlstate 'PT400' using message = 'Order total is too large';
    end if;

    insert into public.orders (id, product_id, product_slug, product_name, unit_price, quantity, full_name, phone, address)
    values (request_id, item.id, item.slug, item.name, item.price, requested_quantity, recipient_name, recipient_phone, delivery_address)
    on conflict (id) do nothing
    returning * into saved;

    if not found then
      select o.* into strict saved from public.orders as o where o.id = request_id;
    end if;
  end if;

  if (saved.product_slug, saved.quantity, saved.full_name, saved.phone, saved.address)
      is distinct from (requested_slug, requested_quantity, recipient_name, recipient_phone, delivery_address) then
    raise sqlstate 'PT409' using message = 'Order request has different details';
  end if;

  return query select saved.code, saved.product_name, saved.quantity, saved.total;
end;
$$;

revoke all on function public.place_order(uuid, text, integer, text, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.place_order(uuid, text, integer, text, text, text)
  to service_role;
