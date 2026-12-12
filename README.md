# Giá đỡ điện thoại

Dự án Next.js dùng App Router, TypeScript và Tailwind CSS. Frontend và API chạy cùng một ứng dụng Next.js. Supabase cung cấp PostgreSQL và Data API.

## Chạy trên máy

Yêu cầu Node.js từ 22.19 trở lên. Dùng Node.js 24 cho Cloudflare Workers Builds.

```bash
npm ci
npm run dev
```

- [Trang giới thiệu](http://localhost:3000/) hiển thị tên và mô tả cửa hàng.
- [Trang sản phẩm](http://localhost:3000/san-pham) thuộc khu vực Public.
- [Trang quản trị](http://localhost:3000/admin) yêu cầu đăng nhập để xem danh sách và chi tiết sản phẩm mẫu.
- [GET /api/v1/public/store](http://localhost:3000/api/v1/public/store) trả về thông tin cửa hàng dưới dạng JSON. Đường dẫn `/api/v1/store` cùng trỏ tới API này.

Để thử luồng mua hàng, chọn một sản phẩm trên trang chủ, bấm **Mua hàng**, rồi nhập thông tin mẫu để đặt hàng. `POST /api/v1/public/orders` kiểm tra thông tin, tính tổng tiền từ giá mẫu và trả mã `DEMO-…`. Danh mục mẫu nằm trong `src/server/products/demo-products.ts`. API đặt hàng mẫu xử lý dữ liệu trong bộ nhớ và trả kết quả ngay.

Khi chạy `npm run dev` với cả hai biến Supabase còn trống, trang và API dùng dữ liệu mẫu. Để chạy demo trên môi trường production, đặt `STORE_DEMO_MODE=true` và để cả hai biến Supabase trống. Khi kết nối Supabase, đặt đủ cả hai biến trên môi trường chạy ứng dụng.

## Triển khai lên Cloudflare Workers

Kết nối repo `anhduongnguye/giado` với Worker tên `giado`. Chọn nhánh `main` và thư mục gốc của repo. Nhập hai lệnh sau trong **Settings → Build**. [Hướng dẫn cấu hình Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)

| Trường | Giá trị |
| --- | --- |
| Build command | `npm run cf:build` |
| Deploy command | `npm run cf:deploy` |

`wrangler.jsonc` bật `STORE_DEMO_MODE` để trang cửa hàng chạy với dữ liệu mẫu khi hai biến Supabase còn trống. Khi dùng Supabase thật, đặt `SUPABASE_URL` và `SUPABASE_PUBLISHABLE_KEY` trong **Settings → Variables and Secrets** của Worker. Để bật Admin demo ở môi trường đó, thêm `ADMIN_DEMO_EMAIL`, `ADMIN_DEMO_PASSWORD_HASH` và `ADMIN_DEMO_SESSION_SECRET` dưới dạng Worker secrets. [Biến môi trường và secrets trên Workers](https://opennext.js.org/cloudflare/howtos/env-vars)

Chạy thử trong runtime Workers trên máy bằng hai lệnh sau.

```bash
npm run cf:build
npm run cf:preview
```

Nếu cần thử đăng nhập Admin trong preview, đặt ba biến Admin vào `.dev.vars` trên máy. Worker dùng Workers Static Assets cho tài nguyên tĩnh và binding `IMAGES` để tối ưu ảnh sản phẩm. OpenNext dùng cấu hình mặc định, không cần bucket R2 hay namespace KV. Bản build Workers tắt Cache Components và Partial Prefetching để tránh lỗi prerender trên các trang Admin. [Cấu hình OpenNext](https://opennext.js.org/cloudflare/get-started) · [Theo dõi hỗ trợ Cache Components](https://github.com/opennextjs/opennextjs-cloudflare/pull/1318)

## Admin demo

```bash
npm run admin:demo:setup
npm run dev
```

Lệnh setup tạo tài khoản `admin@example.test` cùng mật khẩu ngẫu nhiên và in mật khẩu một lần. Cấu hình nằm trong `.env.development.local` với hash mật khẩu và khóa ký phiên. Trong trang [Admin](http://localhost:3000/admin), đăng nhập để xem `/admin/san-pham` rồi bấm tên sản phẩm để mở chi tiết. Phiên hết hạn sau hai giờ và được lưu bằng cookie HttpOnly. Nút **Đăng xuất** xóa cookie của trình duyệt.

Các route đăng nhập và đăng xuất nằm dưới `/api/v1/admin/auth/`. `GET /api/v1/admin/products` và các trang sản phẩm Admin dùng chung bước xác minh phiên ở server. Danh mục dùng dữ liệu mẫu của cửa hàng. [Quản lý phiên trong Next.js](https://nextjs.org/docs/app/guides/authentication#session-management)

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
| Schema và dữ liệu mẫu | `supabase/migrations/`, `supabase/seed.sql` | Tạo bảng, cấp quyền, đặt RLS và thêm bản ghi mẫu |

Các trang Public dùng `src/app/(public)/layout.tsx`. Các trang dưới `/admin` dùng `src/app/admin/layout.tsx`. Cả hai cùng dùng layout gốc. Khi thêm chức năng quản trị, kiểm tra quyền trên server ở từng thao tác đọc hoặc ghi. [Layout trong Next.js](https://nextjs.org/docs/app/getting-started/layouts-and-pages) · [Phân quyền trong Next.js](https://nextjs.org/docs/app/guides/authentication)

Ở trang giới thiệu, Server Component gọi `getStoreProfile()`. API `/api/v1/public/store` cũng dùng hàm này. Service chọn hồ sơ cửa hàng, repository lấy các trường công khai, rồi component nhận tên và mô tả để hiển thị. [Hướng dẫn Next.js về Route Handlers và Server Components](https://nextjs.org/docs/app/guides/backend-for-frontend#server-components)

## Kết nối dữ liệu thật trên Supabase

1. Tạo hoặc chọn dự án Supabase dành cho website. Trong Supabase Dashboard, lấy Project URL và Publishable key.
2. Sao chép `.env.example` thành `.env.local` và điền hai biến sau.

   ```dotenv
   SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. Từ thư mục dự án, khởi tạo CLI một lần rồi áp dụng migration. Thay `YOUR_PROJECT_REF` bằng mã của dự án Supabase đã chọn. Lệnh dưới đây kèm dữ liệu mẫu cho môi trường phát triển. [Quy trình Supabase CLI](https://supabase.com/docs/guides/local-development/cli-workflows#pushing-to-a-remote-project)

   ```bash
   npx supabase@3.6.0 init
   npx supabase@3.6.0 login
   npx supabase@3.6.0 link --project-ref YOUR_PROJECT_REF
   npx supabase@3.6.0 db push --remote --include-seed
   npm run db:types
   ```

4. Khởi động lại `npm run dev`. Bạn có thể đổi `name` và `description` của bản ghi có `slug = 'main'` trong bảng `store_profiles` để kiểm tra trang và API đang đọc dữ liệu thật.

Migration mẫu chỉ cấp quyền đọc ba cột công khai của hồ sơ cửa hàng. RLS giới hạn bản ghi công khai ở `slug = 'main'`. Khi thêm bảng, đặt quyền và chính sách RLS cho bảng trong migration tương ứng. [Tài liệu Supabase về quyền Data API và RLS](https://supabase.com/docs/guides/api/securing-your-api)

## Kiểm tra trước khi triển khai

```bash
npm run lint
npm run typecheck
npm run build
```

`npm run db:types` sinh lại kiểu TypeScript từ schema `public` của dự án Supabase đã liên kết. Chạy lệnh sau khi áp dụng migration và lưu file kiểu đã cập nhật cùng thay đổi schema. [Hướng dẫn Supabase về sinh kiểu từ database](https://supabase.com/docs/guides/api/rest/generating-types)
