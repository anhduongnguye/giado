alter table public.products
  alter column price drop not null,
  alter column price set default 0;

alter table public.products
  add constraint products_price_non_negative check (price >= 0);
