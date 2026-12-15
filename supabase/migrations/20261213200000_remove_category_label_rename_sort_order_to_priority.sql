alter table public.product_categories
  drop column label;

alter table public.product_categories
  rename column sort_order to priority;

alter table public.product_categories
  rename constraint product_categories_sort_order_check
  to product_categories_priority_check;

alter index public.product_categories_active_sort_idx
  rename to product_categories_active_priority_idx;
