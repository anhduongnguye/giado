# Giá đỡ điện thoại

Dự án Next.js dùng App Router, TypeScript và Tailwind CSS. Frontend và API chạy cùng một ứng dụng Next.js. Supabase cung cấp PostgreSQL và Data API.

## Chạy trên máy

Yêu cầu Node.js từ 22.19 trở lên. Dùng Node.js 24 cho Cloudflare Workers Builds. Tạo `.env.local` theo phần [kết nối Supabase](#kết-nối-supabase) trước khi chạy ứng dụng.

```bash
npm ci
npm run dev
```

- [Trang giới thiệu](http://localhost:3000/) hiển thị tên và mô tả cửa hàng.
- [Trang sản phẩm](http://localhost:3000/san-pham) thuộc khu vực Public.
- [Trang quản trị](http://localhost:3000/admin) yêu cầu đăng nhập để xem danh sách và chi tiết sản phẩm.
- [GET /api/v1/public/store](http://localhost:3000/api/v1/public/store) trả về thông tin cửa hàng dưới dạng JSON. Đường dẫn `/api/v1/store` cùng trỏ tới API này.

`POST /api/v1/public/orders` kiểm tra thông tin nhận hàng và gửi yêu cầu tới `place_order` trong Supabase. Hàm này lấy giá đang công bố, lưu tên và đơn giá tại thời điểm đặt, rồi trả mã `GD-…`. Nếu trình duyệt gửi lại cùng mã yêu cầu, hàm trả đơn đã lưu. Xem các đơn đã lưu trong **Supabase → Table Editor → `orders`**.

## Triển khai lên Cloudflare Workers

Kết nối repo `anhduongnguye/giado` với Worker tên `giado`. Chọn nhánh `main` và thư mục gốc của repo. Nhập hai lệnh sau trong **Settings → Build**. [Hướng dẫn cấu hình Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)

| Trường | Giá trị |
| --- | --- |
| Build command | `npm run cf:build` |
| Deploy command | `npm run cf:deploy` |

Đặt `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY` trong **Settings → Variables and Secrets** của Worker. Đặt `SUPABASE_SECRET_KEY` và `ADMIN_SESSION_SECRET` dưới dạng Worker secrets. Tài khoản Admin đăng nhập bằng tên đăng nhập và mật khẩu lưu trong bảng `accounts` của Supabase. [Biến môi trường và secrets trên Workers](https://opennext.js.org/cloudflare/howtos/env-vars)

Chạy thử trong runtime Workers trên máy bằng hai lệnh sau.

```bash
npm run cf:build
npm run cf:preview
```

Đặt biến Supabase và Admin vào `.dev.vars` để thử trong Workers preview. Worker dùng Workers Static Assets cho tài nguyên tĩnh và binding `IMAGES` để tối ưu ảnh sản phẩm. Bản build Workers tắt Cache Components và Partial Prefetching để tránh lỗi prerender trên các trang Admin. [Cấu hình OpenNext](https://opennext.js.org/cloudflare/get-started) · [Theo dõi hỗ trợ Cache Components](https://github.com/opennextjs/opennextjs-cloudflare/pull/1318)

## Admin

Tài khoản Admin nằm trong bảng `accounts` của Supabase, không cấu hình trên máy. Migration `20261212010000_create_accounts.sql` tạo bảng, còn tài khoản đầu tiên cần tạo thủ công: mở **Supabase → SQL Editor**, chạy câu lệnh sinh `password` bằng scrypt bên dưới rồi chèn dòng tương ứng vào `accounts`. Không đưa mật khẩu thật vào migration hay repo. Đổi mật khẩu bằng cách cập nhật `password`; trigger tự thu hồi toàn bộ phiên cũ của tài khoản đó.

```bash
node -e 'const { randomBytes, scryptSync } = require("node:crypto"); const s = randomBytes(16); console.log(s.toString("hex") + ":" + scryptSync(process.argv[1], s, 64).toString("hex"))' 'MAT_KHAU_MOI'
```

Khi phát triển trên máy, đặt `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` và `ADMIN_SESSION_SECRET` trong `.env.local`. `ADMIN_SESSION_SECRET` là chuỗi ngẫu nhiên 32 byte mã hóa base64url, tạo bằng `openssl rand -base64 32 | tr '+/' '-_' | tr -d '='`, rồi chạy `npm run dev`. Thiếu hoặc sai khóa này thì log server báo lỗi và trang đăng nhập báo tài khoản đang chờ cấu hình. Nếu website chạy sau proxy, đặt thêm `SITE_URL` để kiểm tra Origin. Trong trang [Admin](http://localhost:3000/admin), đăng nhập bằng tên đăng nhập và mật khẩu đã lưu trong `accounts` để xem `/admin/san-pham` rồi bấm tên sản phẩm để mở chi tiết. Phiên đăng nhập hết hạn sau hai giờ. Tùy chọn **Ghi nhớ tên đăng nhập** lưu tên đã dùng trong trình duyệt trong 30 ngày.

MVP chỉ hỗ trợ một tài khoản quản lý. Migration `20261213160000_add_admin_account_profile.sql` thêm tên hiển thị, số điện thoại và email, đồng thời ngăn tạo thêm tài khoản. Các thông tin cá nhân và mật khẩu hiện tại được quản lý trong **Admin → Tài khoản**. Đổi mật khẩu sẽ thu hồi phiên hiện tại và yêu cầu đăng nhập lại.

Các route đăng nhập và đăng xuất nằm dưới `/api/v1/admin/auth/`. `GET /api/v1/admin/products` và các trang sản phẩm Admin xác minh phiên ở server trước khi đọc danh mục: mỗi yêu cầu kiểm tra lại tài khoản còn hoạt động và mật khẩu không đổi, nên đổi mật khẩu hoặc tắt tài khoản có hiệu lực ngay. Mật khẩu được hash bằng scrypt với salt riêng cho từng tài khoản; server dùng `SUPABASE_SECRET_KEY` để xác thực và lưu các cập nhật tài khoản. [Quản lý phiên trong Next.js](https://nextjs.org/docs/app/guides/authentication#session-management)

## Thêm chức năng

| Phần | Vị trí | Ví dụ |
| --- | --- | --- |
| Trang Public | `src/app/(public)/` | Thêm `lien-he/page.tsx` để tạo URL `/lien-he` |
| Trang Admin | `src/app/admin/` | Thêm `don-hang/page.tsx` để tạo URL `/admin/don-hang` |
| Giao diện theo tính năng | `src/features/` | Tạo `products/components/` cho các component sản phẩm |
| API Public | `src/app/api/v1/public/` | Thêm `san-pham/route.ts` để phục vụ danh sách sản phẩm công khai |
| API Admin | `src/app/api/v1/admin/` | Dùng `products/route.ts` làm ví dụ cho API có kiểm tra phiên |
| Nghiệp vụ | `src/server/<tính-năng>/*.service.ts` | Kiểm tra và áp dụng quy tắc về giá, tồn kho hoặc đơn hàng |
| Truy vấn | `src/server/<tính-năng>/*.repository.ts` | Đọc hoặc ghi bảng qua Supabase client |
| Kết nối và kiểu database | `src/server/db/` | Dùng `client.ts` trong repository và chạy `npm run db:types` khi schema đổi |
| Cấu hình và schema | `supabase/config.jsonc`, `supabase/migrations/` | Cấu hình CLI, tạo bảng, cấp quyền và đặt chính sách RLS |

Các trang Public dùng `src/app/(public)/layout.tsx`. Các trang quản trị đã đăng nhập dùng `src/app/admin/(dashboard)/layout.tsx`. Trang đăng nhập có bố cục riêng trong `src/app/admin/dang-nhap/`. Khi thêm chức năng quản trị, kiểm tra quyền trên server ở từng thao tác đọc hoặc ghi. [Layout trong Next.js](https://nextjs.org/docs/app/getting-started/layouts-and-pages) · [Phân quyền trong Next.js](https://nextjs.org/docs/app/guides/authentication)

Ở trang giới thiệu, Server Component gọi `getStoreProfile()`. API `/api/v1/public/store` cũng dùng hàm này. Service chọn hồ sơ cửa hàng, repository lấy các trường công khai, rồi component nhận tên và mô tả để hiển thị. [Hướng dẫn Next.js về Route Handlers và Server Components](https://nextjs.org/docs/app/guides/backend-for-frontend#server-components)

## Kết nối Supabase

1. Tạo hoặc chọn dự án Supabase dành cho website. Trong Supabase Dashboard, mở **Connect** để lấy Project URL và Publishable key.
2. Từ thư mục dự án, liên kết Supabase CLI rồi chạy migration. Thay `YOUR_PROJECT_REF` bằng mã project, là phần trước `.supabase.co` trong Project URL. Kiểm tra tên migration trong kết quả `--dry-run` trước khi áp dụng. [Quy trình Supabase CLI](https://supabase.com/docs/guides/local-development/cli-workflows#pushing-to-a-remote-project)

   ```bash
   npx supabase@3.6.0 login
   npx supabase@3.6.0 link --project-ref YOUR_PROJECT_REF
   npx supabase@3.6.0 db push --remote --dry-run
   npx supabase@3.6.0 db push --remote
   npm run db:types
   ```

3. Trong Supabase **Table Editor → `store_profiles`**, thêm dòng `slug = 'main'` với tên và mô tả cửa hàng.
4. Để chạy trên máy, sao chép `.env.example` thành `.env.local` và điền các biến sau. Khởi động lại `npm run dev` để nạp cấu hình. Giữ `SUPABASE_SECRET_KEY` trong môi trường server. [Hướng dẫn khóa Supabase](https://supabase.com/docs/guides/getting-started/api-keys)

   ```dotenv
   SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   SUPABASE_SECRET_KEY=sb_secret_...
   ```

5. Để kết nối website đang triển khai, cấu hình các biến Supabase trên Worker rồi mở `/api/v1/public/store` để kiểm tra tên và mô tả. [Cấu hình biến runtime trên Cloudflare](https://developers.cloudflare.com/workers/configuration/environment-variables/#add-environment-variables-via-the-dashboard)

Thêm sản phẩm thật trong **Supabase → Table Editor → `products`**. Điền `slug`, `name` và `price` theo VND, rồi bật `is_active` khi muốn mở bán. Có thể bổ sung `summary`, `description`, `features`, `image` và `image_alt`. Ảnh có thể lấy từ `public/images/products/` của dự án hoặc một URL công khai trong bucket Supabase Storage `product-images`. RLS cho khách đọc sản phẩm mở bán. Thông tin liên hệ và địa chỉ nằm trong `orders`, bảng dành cho truy cập phía server. [Quyền Data API và RLS](https://supabase.com/docs/guides/api/securing-your-api)

## Kiểm tra trước khi triển khai

```bash
npm run lint
npm run typecheck
npm run build
```

`npm run db:types` sinh lại kiểu TypeScript từ schema `public` của dự án Supabase đã liên kết. Chạy lệnh sau khi áp dụng migration và lưu file kiểu đã cập nhật cùng thay đổi schema. [Hướng dẫn Supabase về sinh kiểu từ database](https://supabase.com/docs/guides/api/rest/generating-types)
