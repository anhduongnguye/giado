alter table public.products
  drop constraint products_category_fkey,
  add constraint products_category_fkey
    foreign key (category) references public.product_categories (slug)
    on update cascade on delete restrict;
