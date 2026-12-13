create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_slug text not null check (
    char_length(product_slug) <= 120 and
    product_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  product_name text not null check (char_length(btrim(product_name)) between 1 and 200),
  unit_price integer not null check (unit_price > 0),
  quantity integer not null check (quantity > 0),
  line_total bigint generated always as (unit_price::bigint * quantity) stored,
  constraint order_items_total_safe
    check (unit_price::bigint * quantity <= 9007199254740991),
  constraint order_items_order_product_unique unique (order_id, product_slug)
);

insert into public.order_items (
  order_id,
  product_id,
  product_slug,
  product_name,
  unit_price,
  quantity
)
select
  id,
  product_id,
  product_slug,
  product_name,
  unit_price,
  quantity
from public.orders
on conflict (order_id, product_slug) do nothing;

alter table public.orders
  add column note text not null default '',
  add column status text not null default 'pending',
  add constraint orders_note_check check (char_length(note) <= 1000),
  add constraint orders_total_positive check (total > 0),
  add constraint orders_status_check check (
    status in ('pending', 'confirmed', 'shipping', 'completed', 'cancelled')
  ),
  alter column total drop expression;

alter table public.orders
  drop constraint orders_product_id_fkey;

drop index if exists public.orders_product_id_idx;

alter table public.orders
  drop column product_id,
  drop column product_slug,
  drop column product_name,
  drop column unit_price,
  drop column quantity,
  alter column total set not null;

create index orders_status_created_at_idx
  on public.orders (status, created_at desc);
create index order_items_order_id_idx
  on public.order_items (order_id);

alter table public.order_items enable row level security;
revoke all on table public.order_items from public, anon, authenticated, service_role;
grant select, insert on table public.order_items to service_role;
grant update (status) on table public.orders to service_role;

drop function public.place_order(uuid, text, integer, text, text, text);

create function public.place_order(
  request_id uuid,
  requested_items jsonb,
  recipient_name text,
  recipient_phone text,
  delivery_address text,
  customer_note text
)
returns table (
  code text,
  status text,
  total bigint,
  items jsonb
)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved public.orders%rowtype;
  requested_count integer;
  available_count integer;
  saved_item_count integer;
  calculated_total bigint;
begin
  if request_id is null
    or jsonb_typeof(requested_items) is distinct from 'array'
    or recipient_name is null
    or char_length(btrim(recipient_name)) not between 1 and 100
    or recipient_phone is null
    or recipient_phone !~ '^\+?[0-9]{8,15}$'
    or delivery_address is null
    or char_length(btrim(delivery_address)) not between 1 and 300
    or customer_note is null
    or char_length(customer_note) > 1000
  then
    raise sqlstate 'PT400' using message = 'Invalid order details';
  end if;

  requested_count := jsonb_array_length(requested_items);
  if requested_count < 1 or requested_count > 50 then
    raise sqlstate 'PT400' using message = 'Invalid order item count';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(requested_items) as requested(
      slug text,
      quantity integer,
      expected_unit_price integer
    )
    where requested.slug is null
      or requested.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
      or requested.quantity is null
      or requested.quantity not between 1 and 99
      or requested.expected_unit_price is null
      or requested.expected_unit_price <= 0
  ) then
    raise sqlstate 'PT400' using message = 'Invalid order items';
  end if;

  if exists (
    select requested.slug
    from jsonb_to_recordset(requested_items) as requested(
      slug text,
      quantity integer,
      expected_unit_price integer
    )
    group by requested.slug
    having count(*) > 1
  ) then
    raise sqlstate 'PT400' using message = 'Duplicate order items';
  end if;

  select saved_order.* into saved
  from public.orders as saved_order
  where saved_order.id = request_id
  for update;

  if found then
    if (saved.full_name, saved.phone, saved.address, saved.note) is distinct from
      (btrim(recipient_name), recipient_phone, btrim(delivery_address), btrim(customer_note))
    then
      raise sqlstate 'PT409' using message = 'Order request has different details';
    end if;

    select count(*) into saved_item_count
    from public.order_items as saved_item
    where saved_item.order_id = saved.id;

    if saved_item_count <> requested_count or exists (
      select 1
      from jsonb_to_recordset(requested_items) as requested(
        slug text,
        quantity integer,
        expected_unit_price integer
      )
      left join public.order_items as saved_item
        on saved_item.order_id = saved.id
        and saved_item.product_slug = requested.slug
      where saved_item.id is null
        or saved_item.quantity <> requested.quantity
    ) then
      raise sqlstate 'PT409' using message = 'Order request has different items';
    end if;

    return query
      select
        saved.code,
        saved.status,
        saved.total,
        coalesce(
          jsonb_agg(
            jsonb_build_object(
              'productSlug', saved_item.product_slug,
              'productName', saved_item.product_name,
              'unitPrice', saved_item.unit_price,
              'quantity', saved_item.quantity,
              'lineTotal', saved_item.line_total
            )
            order by saved_item.product_name
          ),
          '[]'::jsonb
        )
      from public.order_items as saved_item
      where saved_item.order_id = saved.id;
    return;
  end if;

  perform product.id
  from public.products as product
  join jsonb_to_recordset(requested_items) as requested(
    slug text,
    quantity integer,
    expected_unit_price integer
  ) on requested.slug = product.slug
  where product.is_active
  order by product.id
  for share of product;

  select
    count(*),
    count(*) filter (
      where product.id is not null
        and product.price is not null
        and product.price > 0
    ),
    coalesce(sum(product.price::bigint * requested.quantity), 0)
  into requested_count, available_count, calculated_total
  from jsonb_to_recordset(requested_items) as requested(
    slug text,
    quantity integer,
    expected_unit_price integer
  )
  left join public.products as product
    on product.slug = requested.slug
    and product.is_active;

  if available_count <> requested_count then
    raise sqlstate 'PT404' using message = 'Product unavailable';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(requested_items) as requested(
      slug text,
      quantity integer,
      expected_unit_price integer
    )
    join public.products as product
      on product.slug = requested.slug
      and product.is_active
    where product.price is distinct from requested.expected_unit_price
  ) then
    raise sqlstate 'PT412' using message = 'Product price changed';
  end if;

  if calculated_total > 9007199254740991 then
    raise sqlstate 'PT400' using message = 'Order total is too large';
  end if;

  insert into public.orders (
    id,
    full_name,
    phone,
    address,
    note,
    status,
    total
  )
  values (
    request_id,
    btrim(recipient_name),
    recipient_phone,
    btrim(delivery_address),
    btrim(customer_note),
    'pending',
    calculated_total
  )
  on conflict (id) do nothing
  returning * into saved;

  if not found then
    select saved_order.* into strict saved
    from public.orders as saved_order
    where saved_order.id = request_id
    for update;

    if (saved.full_name, saved.phone, saved.address, saved.note) is distinct from
      (btrim(recipient_name), recipient_phone, btrim(delivery_address), btrim(customer_note))
    then
      raise sqlstate 'PT409' using message = 'Order request has different details';
    end if;

    select count(*) into saved_item_count
    from public.order_items as saved_item
    where saved_item.order_id = saved.id;

    if saved_item_count <> requested_count or exists (
      select 1
      from jsonb_to_recordset(requested_items) as requested(
        slug text,
        quantity integer,
        expected_unit_price integer
      )
      left join public.order_items as saved_item
        on saved_item.order_id = saved.id
        and saved_item.product_slug = requested.slug
      where saved_item.id is null
        or saved_item.quantity <> requested.quantity
    ) then
      raise sqlstate 'PT409' using message = 'Order request has different items';
    end if;
  else
    insert into public.order_items (
      order_id,
      product_id,
      product_slug,
      product_name,
      unit_price,
      quantity
    )
    select
      request_id,
      product.id,
      product.slug,
      product.name,
      product.price,
      requested.quantity
    from jsonb_to_recordset(requested_items) as requested(
      slug text,
      quantity integer,
      expected_unit_price integer
    )
    join public.products as product
      on product.slug = requested.slug
      and product.is_active;
  end if;

  return query
    select
      saved.code,
      saved.status,
      saved.total,
      coalesce(
        jsonb_agg(
          jsonb_build_object(
            'productSlug', saved_item.product_slug,
            'productName', saved_item.product_name,
            'unitPrice', saved_item.unit_price,
            'quantity', saved_item.quantity,
            'lineTotal', saved_item.line_total
          )
          order by saved_item.product_name
        ),
        '[]'::jsonb
      )
    from public.order_items as saved_item
    where saved_item.order_id = saved.id;
end;
$$;

revoke all on function public.place_order(uuid, jsonb, text, text, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.place_order(uuid, jsonb, text, text, text, text)
  to service_role;

grant select on table public.orders to service_role;
