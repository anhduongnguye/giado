create table public.banners (
  position smallint primary key check (position between 1 and 3),
  image text not null check (image = '/images/anhgiado.jpg' or image ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/banners/[1-3]/[a-f0-9-]{36}\.webp$'),
  pre_title text not null default '' check (char_length(pre_title) <= 60),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 200),
  is_active boolean not null default true,
  revision uuid not null default gen_random_uuid()
);

alter table public.banners enable row level security;
revoke all on public.banners from public, anon, authenticated;
grant select,insert,update,delete on public.banners to service_role;
grant select (position,image,pre_title,title,description,is_active) on public.banners to anon,authenticated;
create policy "Show active banners" on public.banners for select to anon,authenticated using (is_active);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('banners','banners',true,2097152,array['image/webp'])
on conflict (id) do nothing;

insert into public.banners(position,image,pre_title,title,description) values
  (1, '/images/anhgiado.jpg', 'Maki · Giá đỡ điện thoại để bàn', E'Góc làm việc\ngọn gàng\nmỗi ngày', 'Điều chỉnh góc nhìn khi học, họp trực tuyến hay xem phim. Giá đỡ nhỏ gọn giúp bạn có thêm chỗ trên bàn.'),
  (2, '/images/anhgiado.jpg', 'Maki · Giá đỡ điện thoại ô tô', E'Bản đồ\nngay trong\ntầm mắt', 'Cố định điện thoại trong xe và chỉnh góc màn hình để dễ theo dõi chỉ đường trên từng chuyến đi.'),
  (3, '/images/anhgiado.jpg', 'Maki · Gậy chụp ảnh và tripod', E'Cả nhóm\ncùng vào\nkhung hình', 'Dựng tripod, chọn góc máy và hẹn giờ để ai cũng có mặt trong bức ảnh kỷ niệm.');
notify pgrst, 'reload schema';
