insert into public.store_profiles (slug, name, description)
values (
  'main',
  'Giá đỡ điện thoại',
  'Giá đỡ điện thoại cho bàn làm việc, góc học tập và không gian tại nhà.'
)
on conflict (slug) do nothing;
