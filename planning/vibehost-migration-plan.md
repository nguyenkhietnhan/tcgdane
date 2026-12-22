# Kế hoạch chuyển TCG Dane sang Vibe Host (Cách B)

Trạng thái: **Bản nháp, chờ chủ dự án duyệt.** Ngày 2026-12-21.
> **Cập nhật 2026-12-23:** thứ tự làm việc đã đổi sang `planning/tcgdane-local-first-plan.md` (làm hết ở local, lên host sau cùng). Giai đoạn 0 (Q1-Q6) dời xuống cuối; các giai đoạn 1-6 giữ nguyên nội dung.
Căn cứ: trang https://www.matbao.net/hosting/vibe-hosting (đọc ngày 2026-12-21), so sánh hobbyai và Collectr, mã nguồn hiện tại.
Quy ước: `[Observed]` là thấy trên trang hoặc trong code; `[Inferred]` là suy đoán; `[Unknown]` là chưa có thông tin.

## 1. Quyết định của chủ dự án

- Dùng stack mục 2 của bản so sánh: Next.js, Tailwind, PostgreSQL, Redis (sau), Cloudflare, R2, GitHub Actions, Sentry, analytics.
- Dời **cả database và đăng nhập** vào Vibe Host (Cách B), bỏ Supabase.
- Hosting: Vibe Host gói Basic (119.200 đ/tháng khuyến mãi đến 31/12/2026, giá gia hạn chưa ghi).
- Hướng Rails đã bỏ (2026-12-21). Yêu cầu sản phẩm nằm ở `planning/tcgdane-prd-v3.md`.

## 2. Phải xác nhận với Mắt Bão trước (dùng 7 ngày thử)

Các câu này quyết định Cách B có làm được không. Chưa trả lời thì chưa viết dòng code nào.

| # | Câu hỏi | Vì sao quan trọng |
|---|---|---|
| Q1 | Tài khoản database có tạo được role, bật row-level security, cài extension (`pg_trgm`, `pgcrypto`...) không? | Schema hiện tại dùng RLS, role riêng và hàm security definer. |
| Q2 | Database có mở kết nối từ ngoài (GitHub Actions) không, và có IP allow-list không? | Job giá, FX, catalog đang chạy từ GitHub Actions bằng service role. |
| Q3 | Có cron hoặc worker chạy nền trên host không? | Nếu có thì job giá chạy ngay trên host. |
| Q4 | Phiên bản Node.js và PostgreSQL có chọn được không? (cần Node 24, Postgres 16 trở lên) | Repo yêu cầu Node 24. |
| Q5 | Giá gia hạn, băng thông, giới hạn kết nối database? | Chưa ghi trên trang. |
| Q6 | Có gửi email xác minh và đặt lại mật khẩu được không (SMTP)? | Supabase đang gửi giúp. |

## 3. Việc phải làm

| Giai đoạn | Việc | Ghi chú |
|---|---|---|
| 0 | Trả lời Q1-Q6, dựng thử một app Next.js trống và một Postgres trên bản dùng thử | Cổng chặn. |
| 1 | Database | Tạo schema lại từ 17 migration trong `supabase/migrations/`. Thay `auth.users` bằng bảng người dùng của app. Thay `auth.uid()` bằng hàm đọc id người dùng từ cài đặt của phiên kết nối, để giữ RLS và các bài test cách ly dữ liệu. Tự tạo các role `anon`, `authenticated`, `service_role` nếu Q1 cho phép. |
| 2 | Lớp truy cập dữ liệu | Thay `@supabase/supabase-js` và `@supabase/ssr` bằng một client Postgres (`postgres` hoặc `pg`). 237 chỗ trong 58 file (nhiều nhất: `portfolio/actions.ts`, `dashboard-data.ts`, `add.ts`, `change.ts`). Nhiều logic đã nằm trong hàm database nên chỉ cần gọi lại. |
| 3 | Đăng nhập | Dùng Better Auth: Google và email + mật khẩu có xác minh email (theo N5, N9). Viết lại `sign-in`, `sign-up`, `forgot-password`, `reset-password`, `auth/confirm`, `proxy.ts`. Cần dịch vụ gửi email (Q6). |
| 4 | Job dữ liệu | Đổi `scripts/` và `src/lib/{catalog,prices,fx}` sang kết nối Postgres trực tiếp. Chạy từ GitHub Actions nếu Q2 đồng ý, ngược lại chạy trên host (Q3). |
| 5 | Kiểm thử | Test pgTAP chạy trên Postgres Docker thường, không dùng `supabase test db`. Viết lại các test Vitest đang mock Supabase (khoảng 25 file). Sửa job `database` trong CI. Giữ ít nhất test đăng nhập, quyền sở hữu dữ liệu, tính tiền. |
| 6 | Giao diện | Thêm Tailwind, làm dần theo bố cục hobbyai và Collectr. Làm song song hoặc sau giai đoạn 5. |
| 7 | Chuyển | Nhập repo từ GitHub, cấu hình biến môi trường, Cloudflare trước tên miền, analytics. Cutover khi mọi kiểm thử xanh. |

## 4. Rủi ro

- **Mốc 24/12 không kịp cho Cách B.** Giai đoạn 1 đến 5 là thay lớp nền của app. Đề xuất: giữ bản Vercel + Supabase đang chạy làm dự phòng (đúng như `CLAUDE.md` ghi) và đặt ngày chuyển mới sau khi qua giai đoạn 5.
- Nếu Q1 hoặc Q2 trả lời "không", Cách B bị chặn. Khi đó quay về Cách A (giữ Supabase, chỉ chuyển web).
- Người dùng cũ không được chuyển sang (giống N10); mật khẩu Supabase không mang sang được. Cần chủ dự án xác nhận chấp nhận.
- Khuyến mãi hết 31/12/2026, giá sau đó chưa biết.
- File app ghi lúc chạy không được backup: ảnh để trên R2, không để trên ổ host.
- Backup database của host là theo lịch; cần thử khôi phục một lần trước khi cutover.

## 5. Việc chưa làm

Chưa sửa code, chưa mua gói. `CLAUDE.md`, hiến pháp và README đã cập nhật. Sau khi chủ dự án duyệt kế hoạch này, tách giai đoạn thành việc cần làm.
