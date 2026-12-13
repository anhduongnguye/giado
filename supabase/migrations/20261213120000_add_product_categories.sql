alter table public.products
  add column category text not null default 'gia-do-dien-thoai-ipad-cao-cap',
  add constraint products_category_check check (
    category in (
      'gia-do-dien-thoai-ipad-cao-cap',
      'gia-do-gan-xe-may',
      'gia-do-gan-xe-hoi',
      'gay-chup-hinh'
    )
  );

with categorized as (
  select
    id,
    case
      when slug in (
        'gia-do-dien-thoai-gap-gon',
        'gia-do-dien-thoai-hop-kim-nhom',
        'kep-dien-thoai-gan-ban-linh-hoat'
      ) then 'gia-do-dien-thoai-ipad-cao-cap'
      when slug like '%-mau-%' then case
        ((substring(slug from 'mau-([0-9]+)$'))::integer - 4) % 4
        when 0 then 'gia-do-dien-thoai-ipad-cao-cap'
        when 1 then 'gia-do-gan-xe-may'
        when 2 then 'gia-do-gan-xe-hoi'
        else 'gay-chup-hinh'
      end
      else 'gia-do-dien-thoai-ipad-cao-cap'
    end as category
  from public.products
)
update public.products as product
set category = categorized.category
from categorized
where product.id = categorized.id;

update public.products
set
  name = case category
    when 'gia-do-dien-thoai-ipad-cao-cap' then 'Giá đỡ điện thoại - iPad cao cấp'
    when 'gia-do-gan-xe-may' then 'Giá đỡ gắn xe máy'
    when 'gia-do-gan-xe-hoi' then 'Giá đỡ gắn xe hơi'
    else 'Gậy chụp hình'
  end || ' (Mẫu ' || lpad(substring(slug from 'mau-([0-9]+)$'), 2, '0') || ')',
  summary = case category
    when 'gia-do-dien-thoai-ipad-cao-cap' then 'Giá đỡ để bàn dành cho điện thoại và iPad.'
    when 'gia-do-gan-xe-may' then 'Giá đỡ điện thoại dùng trên xe máy.'
    when 'gia-do-gan-xe-hoi' then 'Giá đỡ điện thoại bố trí trong xe hơi.'
    else 'Gậy chụp hình cầm tay cho ảnh và video.'
  end,
  description = case category
    when 'gia-do-dien-thoai-ipad-cao-cap' then 'Mẫu giá đỡ để bàn cho điện thoại và iPad, phù hợp khi làm việc, học tập hoặc xem nội dung.'
    when 'gia-do-gan-xe-may' then 'Mẫu giá đỡ điện thoại dành cho xe máy, giúp đặt điện thoại ở vị trí thuận tiện khi cần xem chỉ đường.'
    when 'gia-do-gan-xe-hoi' then 'Mẫu giá đỡ điện thoại dùng trong xe hơi, giúp đặt điện thoại ở vị trí thuận tiện khi xem bản đồ.'
    else 'Mẫu gậy chụp hình cầm tay, phù hợp để tự chụp ảnh và quay video.'
  end,
  features = case category
    when 'gia-do-dien-thoai-ipad-cao-cap' then array['Dùng với điện thoại và iPad', 'Đặt trên bàn làm việc', 'Ảnh sản phẩm hiện là ảnh minh họa']
    when 'gia-do-gan-xe-may' then array['Dành cho xe máy', 'Bố trí điện thoại gần tầm nhìn', 'Ảnh sản phẩm hiện là ảnh minh họa']
    when 'gia-do-gan-xe-hoi' then array['Dành cho xe hơi', 'Bố trí điện thoại để xem bản đồ', 'Ảnh sản phẩm hiện là ảnh minh họa']
    else array['Dùng để chụp ảnh và quay video', 'Thiết kế dạng gậy cầm tay', 'Ảnh sản phẩm hiện là ảnh minh họa']
  end
where slug like '%-mau-%';

create index products_category_created_at_slug_idx
  on public.products (category, created_at desc, slug);

grant select (category) on public.products to anon, authenticated;
