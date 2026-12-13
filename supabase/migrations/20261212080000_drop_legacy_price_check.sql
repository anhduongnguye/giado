alter table public.products
  drop constraint if exists products_price_check;

delete from public.products where slug = 'test-slug';
