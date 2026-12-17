begin;
alter table public.products
  add column brand text not null default '',
  add column thumbnail text generated always as (image) stored,
  add column specifications jsonb not null default '[]',
  add column content jsonb,
  add column warranty integer not null default 0 check(warranty>=0),
  add column is_featured boolean not null default false,
  add column priority integer not null default 0 check(priority>=0),
  add column updated_at timestamptz not null default now(),
  drop constraint products_image_check,
  add constraint products_image_check check (image ~ '^(/images/products/|https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/(products|product-images)/)([a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-]+\.(png|jpe?g|webp|avif)$');
grant select (brand,thumbnail,specifications,content,warranty,is_featured,priority,id) on public.products to anon,authenticated;

create table public.product_options (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 name text not null check(length(btrim(name)) between 1 and 50),
 "values" jsonb not null check(jsonb_typeof("values")='array' and jsonb_array_length("values")>0),
 priority integer not null,
 unique(product_id,name)
);
create table public.product_variants (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 sku text not null check(length(btrim(sku)) between 1 and 80),
 options jsonb not null default '{}' check(jsonb_typeof(options)='object'),
 price integer not null check(price>=0),
 compare_at_price integer check(compare_at_price>price),
 cost_price integer check(cost_price>=0),
 stock integer check(stock>=0),
 image text,
 weight integer check(weight>=0),
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique(product_id,options) deferrable initially deferred,
 unique(product_id,id)
);
create unique index product_variants_sku on public.product_variants(upper(sku));
create table public.product_images (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 variant_id uuid,
 image text not null,
 alt text not null default '',
 priority integer not null,
 foreign key(product_id,variant_id) references public.product_variants(product_id,id) on delete cascade
);
create index product_images_product on public.product_images(product_id,priority);
alter table public.product_options enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
revoke all on public.product_options,public.product_variants,public.product_images from public,anon,authenticated;
grant select,insert,update,delete on public.product_options,public.product_variants,public.product_images to service_role;
grant select on public.product_options,public.product_images to anon,authenticated;
grant select(id,product_id,sku,options,price,compare_at_price,stock,image,weight,is_active) on public.product_variants to anon,authenticated;
create policy visible_options on public.product_options for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.is_active));
create policy visible_variants on public.product_variants for select to anon,authenticated using(is_active and exists(select 1 from public.products p where p.id=product_id and p.is_active));
create policy visible_gallery on public.product_images for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.is_active) and (variant_id is null or exists(select 1 from public.product_variants v where v.id=variant_id)));

insert into public.product_variants(product_id,sku,price)
select id,'SP-'||upper(replace(id::text,'-','')),coalesce(price,0) from public.products;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('products','products',true,2097152,array['image/webp']) on conflict(id) do nothing;

-- Keep existing product writers and old, single-option storefronts usable.
create function public.sync_product_default() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' then
  insert into public.product_variants(product_id,sku,price) values(new.id,'SP-'||upper(replace(new.id::text,'-','')),coalesce(new.price,0));
 elsif new.price is distinct from old.price and current_setting('store.editing',true) is distinct from 'yes' then
  update public.product_variants set price=coalesce(new.price,0) where product_id=new.id and options='{}';
  if not found then raise exception 'Edit prices per variant'; end if;
 end if;
 return new;
end $$;
create trigger sync_default after insert or update of price on public.products for each row execute function public.sync_product_default();
create function public.touch_product() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=clock_timestamp();return new;end $$;
create trigger update_product_time before update on public.products for each row execute function public.touch_product();

alter table public.order_items drop constraint order_items_order_product_unique,
 add column variant_id uuid,
 add column sku text,
 add column options jsonb not null default '{}',
 add column cost_price integer,
 add column stock_deducted boolean not null default false,
 add unique(order_id,variant_id);
revoke select on public.order_items from anon,authenticated;
create index order_items_variant on public.order_items(variant_id);

create function public.save_product_catalog(payload jsonb) returns uuid
language plpgsql security invoker set search_path='' as $$
declare
 pid uuid:=coalesce((payload->>'id')::uuid,gen_random_uuid());
 p public.products%rowtype;
 v jsonb;
 min_price integer;
begin
 perform set_config('store.editing','yes',true);
 if jsonb_typeof(payload->'variants') is distinct from 'array' or jsonb_array_length(payload->'variants') not between 1 and 200 then raise exception 'Invalid variants';end if;
 select min((x->>'price')::integer) into min_price from jsonb_array_elements(payload->'variants') x where (x->>'is_active')::boolean;
 if payload->>'id' is null then
  insert into public.products(id,slug,name,category,price) values(pid,payload->>'slug',payload->>'name',payload->>'category',coalesce(min_price,0));
 else
  select * into p from public.products where id=pid for update;
  if not found or p.updated_at is distinct from (payload->>'updated_at')::timestamptz then
   raise sqlstate 'PT409' using message='Product changed';
  end if;
 end if;
 update public.products set name=payload->>'name',category=payload->>'category',summary=payload->>'summary',
 brand=payload->>'brand',price=coalesce(min_price,0),image=payload->>'image',image_alt=payload->>'imageAlt',
 description=payload->>'description',features=array(select jsonb_array_elements_text(payload->'features')),
 content=payload->'content',specifications=payload->'specifications',warranty=(payload->>'warranty')::int,
 is_featured=(payload->>'is_featured')::boolean,priority=(payload->>'priority')::int,is_active=(payload->>'isActive')::boolean where id=pid;
 delete from public.product_options where product_id=pid;
 insert into public.product_options(product_id,name,"values",priority)
 select pid,o->>'name',o->'values',n from jsonb_array_elements(payload->'options') with ordinality t(o,n);
 delete from public.product_images where product_id=pid;
 if exists(select 1 from public.product_variants pv join public.order_items i on i.variant_id=pv.id
 join public.orders ord on ord.id=i.order_id where pv.product_id=pid and ord.status not in ('cancelled','completed')
 and not exists(select from jsonb_array_elements(payload->'variants') x where (x->>'id')::uuid=pv.id and x->'options'=pv.options and (not i.stock_deducted or x->>'stock' is not null))) then
  raise sqlstate 'PT422' using message='Pending orders';
 end if;
 delete from public.product_variants pv where product_id=pid and not exists(select from jsonb_array_elements(payload->'variants') x where (x->>'id')::uuid=pv.id);
 -- Allow two existing rows to exchange SKU codes.
 update public.product_variants set sku='TMP-'||gen_random_uuid()::text where product_id=pid;
 for v in select * from jsonb_array_elements(payload->'variants') loop
  insert into public.product_variants as pv(id,product_id,sku,options,price,compare_at_price,cost_price,stock,image,weight,is_active)
  values((v->>'id')::uuid,pid,v->>'sku',v->'options',(v->>'price')::integer,(v->>'compare_at_price')::int,
   (v->>'cost_price')::int,(v->>'stock')::int,v->>'image',(v->>'weight')::int,(v->>'is_active')::boolean)
  on conflict(id) do update set sku=excluded.sku,options=excluded.options,price=excluded.price,compare_at_price=excluded.compare_at_price,
  cost_price=excluded.cost_price,stock=excluded.stock,image=excluded.image,weight=excluded.weight,is_active=excluded.is_active
  where pv.product_id=pid;
  if not found then raise exception 'Variant belongs to another product';end if;
 end loop;
 insert into public.product_images(product_id,variant_id,image,alt,priority)
 select pid,(x->>'variant_id')::uuid,x->>'image',x->>'alt',n from jsonb_array_elements(payload->'gallery') with ordinality t(x,n);
 return pid;
end $$;
revoke all on function public.save_product_catalog(jsonb) from public,anon,authenticated;
grant execute on function public.save_product_catalog(jsonb) to service_role;
create or replace function public.place_order(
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
  line record;
  lines jsonb := '[]';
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
  perform pg_advisory_xact_lock(hashtextextended(request_id::text,0));
  select * into saved from public.orders o where o.id=request_id for update;
  if found then
    if (saved.full_name,saved.phone,saved.address,saved.note) is distinct from
      (btrim(recipient_name),recipient_phone,btrim(delivery_address),btrim(customer_note))
      or (select count(*) from public.order_items i where i.order_id=request_id)<>requested_count
      or (select count(distinct i.id) from public.order_items i join
        jsonb_to_recordset(requested_items) r(slug text,variant_id uuid,quantity int,expected_unit_price int)
        on i.product_slug=r.slug and i.quantity=r.quantity and i.unit_price=r.expected_unit_price
        and (i.variant_id=r.variant_id or (r.variant_id is null and i.options='{}'))
        where i.order_id=request_id)<>requested_count then
        raise sqlstate 'PT409' using message='Request mismatch';
    end if;
  else
    -- Consistent parent lock order across checkout, cancellation and catalog edits.
    perform p.id from public.products p where p.slug in (select x->>'slug' from jsonb_array_elements(requested_items) x) order by p.id for update;
    calculated_total:=0;
    for line in select p.id pid,p.slug,p.name,v.id vid,v.sku,v.options,v.price,v.stock,v.cost_price,r.quantity,r.expected_unit_price
      from jsonb_to_recordset(requested_items) r(slug text,variant_id uuid,quantity int,expected_unit_price int)
      join public.products p on p.slug=r.slug and p.is_active
      join public.product_variants v on v.product_id=p.id and v.is_active
        and (v.id=r.variant_id or (r.variant_id is null and v.options='{}'))
      order by v.id for update of v
    loop
      if line.price<1 then raise sqlstate 'PT404' using message='Unavailable';end if;
      if line.price<>line.expected_unit_price then raise sqlstate 'PT412' using message='Price changed';end if;
      if line.stock<line.quantity then raise sqlstate 'PT422' using message='Insufficient stock';end if;
      calculated_total:=calculated_total+line.quantity::bigint*line.price;
      lines:=lines||jsonb_build_array(to_jsonb(line));
    end loop;
    if jsonb_array_length(lines)<>requested_count then raise sqlstate 'PT404' using message='Unavailable';end if;
    if (select count(distinct x->>'vid') from jsonb_array_elements(lines) x)<>requested_count then raise sqlstate 'PT400' using message='Duplicate variant';end if;
    insert into public.orders(id,full_name,phone,address,note,status,total)
    values(request_id,btrim(recipient_name),recipient_phone,btrim(delivery_address),btrim(customer_note),'pending',calculated_total) returning * into saved;
    insert into public.order_items(order_id,product_id,product_slug,product_name,variant_id,sku,options,unit_price,quantity,cost_price,stock_deducted)
    select request_id,pid,slug,name,vid,sku,options,price,quantity,cost_price,stock is not null
    from jsonb_to_recordset(lines) l(pid uuid,slug text,name text,vid uuid,sku text,options jsonb,price integer,quantity integer,cost_price integer,stock integer);
    update public.product_variants v set stock=v.stock-i.quantity from public.order_items i
      where i.order_id=request_id and v.id=i.variant_id and i.stock_deducted;
    update public.products set updated_at=now() where id in (select i.product_id from public.order_items i where i.order_id=request_id and i.stock_deducted);
  end if;
  return query select saved.code,saved.status,saved.total,jsonb_agg(jsonb_build_object(
    'productSlug',i.product_slug,'variantId',i.variant_id,'sku',i.sku,'options',i.options,
    'productName',i.product_name,'unitPrice',i.unit_price,'quantity',i.quantity,'lineTotal',i.line_total)
    order by i.product_name,i.sku)
    from public.order_items i where i.order_id=request_id;
end $$;

create function public.restore_cancelled_stock() returns trigger language plpgsql set search_path='' as $$
begin
 if old.status in ('cancelled','completed') and new.status<>old.status then raise exception 'Order closed';end if;
 if new.status='cancelled' and old.status<>'cancelled' then
  perform p.id from public.products p join public.order_items i on i.product_id=p.id where i.order_id=new.id order by p.id for update of p;
  update public.product_variants v set stock=v.stock+i.quantity from public.order_items i where i.order_id=new.id and i.stock_deducted and v.id=i.variant_id;
  update public.products set updated_at=now() where id in (select i.product_id from public.order_items i where i.order_id=new.id and i.stock_deducted);
 end if;
 return new;
end $$;
create trigger restore_stock before update of status on public.orders for each row execute function public.restore_cancelled_stock();

create function public.catalog_sales() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('orders',count(distinct o.id),'revenue',coalesce(sum(i.line_total),0),
 'cost',coalesce(sum(i.quantity::bigint*i.cost_price),0),'missing',count(*) filter(where i.cost_price is null),
 'margin',coalesce(sum(i.line_total-i.quantity::bigint*i.cost_price),0))
 from public.orders o join public.order_items i on o.id=i.order_id where o.status='completed'
$$;
revoke all on function public.catalog_sales() from public,anon,authenticated;
grant execute on function public.catalog_sales() to service_role;
notify pgrst,'reload schema';
commit;
