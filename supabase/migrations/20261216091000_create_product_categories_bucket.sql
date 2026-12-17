insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product_categories', 'product_categories', true, 2097152, array['image/webp'])
on conflict (id) do nothing;
