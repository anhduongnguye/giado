create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (char_length(slug) <= 160 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  excerpt text not null check (char_length(btrim(excerpt)) between 1 and 500),
  cover_image text not null,
  cover_image_alt text not null check (char_length(btrim(cover_image_alt)) between 1 and 240),
  category text not null check (char_length(btrim(category)) between 1 and 80),
  content jsonb not null default '[]'::jsonb
    check (jsonb_typeof(content) = 'array' and jsonb_array_length(content) > 0),
  is_published boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists blog_posts_published_at_slug_idx
  on public.blog_posts (published_at desc, slug)
  where is_published;

alter table public.blog_posts enable row level security;
revoke all on table public.blog_posts from public, anon, authenticated, service_role;
grant select (
  slug,
  title,
  excerpt,
  cover_image,
  cover_image_alt,
  category,
  content,
  is_published,
  published_at
)
  on public.blog_posts to anon, authenticated;
grant select on public.blog_posts to service_role;

drop policy if exists "Visitors can read published blog posts" on public.blog_posts;
create policy "Visitors can read published blog posts"
  on public.blog_posts for select to anon, authenticated
  using (is_published and published_at <= now());

insert into public.blog_posts (
  slug,
  title,
  excerpt,
  cover_image,
  cover_image_alt,
  category,
  content,
  is_published,
  published_at
)
values
  (
    'chon-gia-do-dien-thoai-cho-goc-lam-viec',
    'Chọn giá đỡ điện thoại cho góc làm việc: 5 điểm cần xem',
    'Một chiếc giá đỡ phù hợp giúp màn hình nằm đúng tầm nhìn, bàn làm việc gọn hơn và bạn dễ chuyển đổi giữa học tập, họp trực tuyến và giải trí.',
    '/images/products/gia-do-hop-kim-nhom.jpg',
    'Giá đỡ điện thoại bằng hợp kim nhôm đặt trên bàn làm việc',
    'Góc làm việc',
    $$[
      {"type":"paragraph","text":"Giá đỡ để bàn hữu ích khi bạn thường xuyên xem thông báo, gọi video hoặc dùng điện thoại làm màn hình phụ. Trước khi chọn, hãy nghĩ tới chiếc điện thoại và thói quen sử dụng hằng ngày của mình."},
      {"type":"heading","text":"1. Kiểm tra kích thước và độ tương thích"},
      {"type":"paragraph","text":"Nếu dùng ốp lưng dày hoặc thay đổi giữa điện thoại và máy tính bảng, hãy kiểm tra chiều rộng kẹp và tải trọng của giá. Bề mặt đỡ nên có đệm chống trượt để thiết bị không bị xước hoặc xê dịch."},
      {"type":"heading","text":"2. Chọn góc nhìn dễ chịu"},
      {"type":"paragraph","text":"Một mẫu có thể điều chỉnh độ nghiêng giúp bạn đặt màn hình thẳng trước mặt khi họp, rồi hạ thấp khi đọc nội dung. Đặt điện thoại ở vị trí không phải cúi cổ liên tục và tránh phản chiếu ánh sáng từ cửa sổ."},
      {"type":"heading","text":"3. Ưu tiên chân đế vững và thao tác thuận tiện"},
      {"type":"list","items":["Chân đế đủ rộng, không rung khi chạm màn hình.","Kẹp giữ thiết bị chắc nhưng vẫn tháo lắp dễ dàng.","Có thể gấp gọn nếu bạn thường dọn bàn hoặc mang theo."]},
      {"type":"paragraph","text":"Cuối cùng, hãy thử đặt thiết bị lên giá và chạm nhẹ vào màn hình trước khi sử dụng lâu dài. Một chiếc giá phù hợp là chiếc giúp bạn nhìn rõ, thao tác thoải mái và giữ bàn làm việc ngăn nắp."}
    ]$$::jsonb,
    true,
    now() - interval '4 days'
  ),
  (
    'gia-do-xe-may-cach-chon-vi-tri-lap',
    'Giá đỡ xe máy: chọn vị trí lắp thuận tiện và chắc chắn',
    'Trước khi lắp giá đỡ điện thoại lên xe máy, hãy kiểm tra kích thước ghi đông, độ chắc của kẹp và vị trí đặt để không vướng tay lái.',
    '/images/products/gia-do-kep-ban.jpg',
    'Giá đỡ dạng kẹp minh họa cơ chế kẹp giữ thiết bị',
    'Phụ kiện xe máy',
    $$[
      {"type":"paragraph","text":"Giá đỡ gắn xe máy giúp bạn đặt điện thoại ở vị trí dễ quan sát khi cần xem chỉ đường. Việc chọn đúng loại kẹp và vị trí lắp sẽ giúp thiết bị ổn định hơn trong quá trình di chuyển."},
      {"type":"heading","text":"Chọn loại kẹp phù hợp với xe"},
      {"type":"paragraph","text":"Đo khu vực ghi đông dự định lắp và đối chiếu với khoảng kẹp của sản phẩm. Kiểm tra thêm khoảng trống cho dây phanh, công tắc và các phụ kiện sẵn có; giá đỡ không nên ép vào dây hoặc làm cản trở thao tác lái."},
      {"type":"heading","text":"Đặt điện thoại trong tầm nhìn phù hợp"},
      {"type":"list","items":["Chọn vị trí không che khuất tầm nhìn phía trước.","Xoay màn hình để hạn chế chói nắng và vẫn dễ liếc nhanh.","Đảm bảo điện thoại không chạm bình xăng, kính chắn gió hoặc tay người lái khi đánh lái."]},
      {"type":"heading","text":"Kiểm tra trước mỗi chuyến đi"},
      {"type":"paragraph","text":"Sau khi lắp, thử lắc nhẹ điện thoại và kiểm tra các khớp khóa. Nếu sản phẩm có dây giữ phụ, hãy sử dụng theo hướng dẫn của nhà sản xuất. Chỉ điều chỉnh điện thoại khi xe đã dừng ở nơi an toàn; không thao tác khi đang chạy."},
      {"type":"paragraph","text":"Rung động và thời tiết có thể làm lỏng kẹp theo thời gian, vì vậy hãy kiểm tra lại định kỳ và dừng sử dụng nếu giá đỡ có dấu hiệu nứt hoặc mất độ bám."}
    ]$$::jsonb,
    true,
    now() - interval '3 days'
  ),
  (
    'gia-do-dien-thoai-tren-o-to-vi-tri-lap',
    'Giá đỡ điện thoại trên ô tô: vị trí lắp nào phù hợp?',
    'Taplo, khe gió hay kính lái đều có ưu và nhược điểm. Hãy chọn vị trí tương thích với xe, dễ quan sát và không che khuất các vùng quan trọng.',
    '/images/products/gia-do-gap-gon.jpg',
    'Giá đỡ điện thoại gấp gọn dùng làm ảnh minh họa',
    'Phụ kiện ô tô',
    $$[
      {"type":"paragraph","text":"Một vị trí đặt điện thoại hợp lý giúp người lái xem bản đồ thuận tiện hơn mà không phải rời mắt khỏi đường quá lâu. Trước hết, hãy đọc hướng dẫn của xe và giá đỡ để xác định các vùng không được che chắn."},
      {"type":"heading","text":"Taplo, khe gió hay kính lái?"},
      {"type":"paragraph","text":"Giá đỡ taplo thường dễ đặt trong tầm tay nhưng cần bề mặt phẳng và sạch. Loại gắn khe gió lắp nhanh, tuy nhiên cần kiểm tra hình dạng khe và độ chắc của ngàm. Mẫu hút kính có thể điều chỉnh nhiều góc, nhưng phải nằm ngoài vùng quan sát trực tiếp của người lái."},
      {"type":"heading","text":"Những điểm cần kiểm tra"},
      {"type":"list","items":["Không đặt điện thoại che kính lái, gương hoặc bảng điều khiển.","Tránh khu vực túi khí có thể bung ra; xem kỹ hướng dẫn của xe.","Kiểm tra bề mặt gắn sạch, khô và phù hợp với loại chân đế.","Thử khóa kẹp khi xe đang đỗ trước khi bắt đầu hành trình."]},
      {"type":"heading","text":"Dùng điện thoại khi xe đã dừng"},
      {"type":"paragraph","text":"Hãy cài bản đồ và lộ trình trước khi xuất phát. Nếu cần đổi điểm đến hoặc điều chỉnh giá đỡ, hãy dừng xe ở nơi an toàn rồi mới thao tác. Không có vị trí lắp nào thay thế được sự chú ý của người lái."}
    ]$$::jsonb,
    true,
    now() - interval '2 days'
  ),
  (
    'meo-dung-gay-chup-hinh-de-co-khung-hinh-dep',
    'Gậy chụp hình: mẹo canh khung để ảnh nhóm tự nhiên hơn',
    'Chỉ cần điều chỉnh độ dài, góc máy và vị trí đứng, bạn có thể đưa nhiều người vào khung hình mà vẫn giữ được hậu cảnh gọn gàng.',
    '/images/products/gia-do-hop-kim-nhom.jpg',
    'Phụ kiện điện thoại làm ảnh minh họa cho bài viết chụp hình',
    'Mẹo chụp ảnh',
    $$[
      {"type":"paragraph","text":"Gậy chụp hình giúp người cầm máy có thêm khoảng cách để chụp nhóm hoặc lấy được nhiều cảnh phía sau. Trước khi chụp, hãy kiểm tra khớp nối và khả năng tương thích của điện thoại với kẹp."},
      {"type":"heading","text":"Canh góc và khoảng cách"},
      {"type":"paragraph","text":"Mở gậy vừa đủ để mọi người có chỗ trong khung hình, sau đó thử vài góc hơi cao hơn tầm mắt. Đừng kéo gậy đến mức khiến các khớp mất ổn định; giữ điện thoại cân bằng và tránh đặt ngón tay trước ống kính."},
      {"type":"heading","text":"Chọn nền và ánh sáng"},
      {"type":"list","items":["Đứng ở nơi có ánh sáng chiếu vào mặt, tránh để nguồn sáng mạnh ngay sau lưng.","Dọn bớt chi tiết rối ở hậu cảnh để mọi người nổi bật hơn.","Chừa một khoảng trống nhỏ quanh đầu và vai để ảnh trông thoáng."]},
      {"type":"heading","text":"Chụp an toàn và tự nhiên"},
      {"type":"paragraph","text":"Nếu mẫu gậy có nút chụp hoặc điều khiển từ xa, hãy thử kết nối trước khi cả nhóm vào vị trí. Nếu không, bạn có thể dùng chế độ hẹn giờ. Chụp vài tấm liên tiếp, thay đổi biểu cảm và cất gậy gọn sau khi sử dụng."}
    ]$$::jsonb,
    true,
    now() - interval '1 day'
  )
on conflict (slug) do nothing;
