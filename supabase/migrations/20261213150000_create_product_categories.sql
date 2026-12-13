create table public.product_categories (
  slug text primary key check (
    char_length(slug) between 1 and 120 and
    slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
  ),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  description text not null default '' check (char_length(description) <= 500),
  label text not null default '' check (char_length(label) <= 60),
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.product_categories
  (slug, name, description, label, sort_order, is_active)
values
  (
    'gia-do-dien-thoai-ipad-cao-cap',
    'Giá đỡ điện thoại - iPad cao cấp',
    'Giá đỡ gọn đẹp cho điện thoại và máy tính bảng.',
    'ĐIỆN THOẠI · IPAD',
    0,
    true
  ),
  (
    'gia-do-gan-xe-may',
    'Giá đỡ gắn xe máy',
    'Mẫu giá đỡ điện thoại dành cho xe máy.',
    'XE MÁY',
    1,
    true
  ),
  (
    'gia-do-gan-xe-hoi',
    'Giá đỡ gắn xe hơi',
    'Giữ điện thoại thuận tiện trong khoang xe.',
    'XE HƠI',
    2,
    true
  ),
  (
    'gay-chup-hinh',
    'Gậy chụp hình',
    'Gậy chụp hình cho những khung hình rộng hơn.',
    'CHỤP HÌNH',
    3,
    true
  );

alter table public.product_categories enable row level security;
revoke all on table public.product_categories from public, anon, authenticated, service_role;
grant select on table public.product_categories to anon, authenticated, service_role;
grant insert, update on table public.product_categories to service_role;

create policy "Anyone can read product categories"
  on public.product_categories for select to anon, authenticated using (true);

create index product_categories_active_sort_idx
  on public.product_categories (is_active, sort_order, name);

alter table public.products
  drop constraint products_category_check,
  add constraint products_category_fkey
    foreign key (category) references public.product_categories (slug)
    on update restrict on delete restrict;

grant select (category) on public.products to anon, authenticated;
