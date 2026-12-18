# nhattran.life

Blog cá nhân của Nhật Trần. Trang tĩnh được build từ file Markdown, chạy trên Cloudflare Workers.

## Cấu trúc

| Thư mục / file | Vai trò |
|---|---|
| `content/bai/*.md` | Bài viết dài. Tên file là đường dẫn: `ten-bai.md` → `/bai/ten-bai/` |
| `content/nhat-ky/YYYY-MM-DD.md` | Nhật ký mỗi ngày, tên file là ngày |
| `src/data.mjs` | Chữ cố định: không gian, hành trình, quan điểm, chuyên môn, khoá học, hợp tác, liên hệ |
| `build.mjs` | Đọc nội dung, xuất HTML vào `public/` |
| `public/assets/` | CSS và JS (giao diện sáng/tối, tìm kiếm, bàn ảnh, tiến độ đọc...) |
| `src/img/` | Ảnh gốc (lấy từ trang cũ) |
| `public/img/` | Ảnh WebP cho web, `public/img/sm/` là bản nhỏ |
| `public/og/` | Ảnh chia sẻ Facebook/Zalo cho từng bài |
| `tools/` | Script tạo ảnh WebP và ảnh chia sẻ, kèm font |
| `src/worker.js` | Cloudflare Worker: trả trang tĩnh và API `/api/subscribe` |

## Viết bài mới

Tạo file `content/bai/ten-bai.md`:

```
---
title: Tiêu đề bài
space: tu-duy        # tu-duy | tien | ai | loi-song | tro-thanh
label: Bài học       # nhãn nhỏ cạnh chuyên mục
date: 2026-12-20
read: 4              # số phút đọc
excerpt: Một hai câu hiện ở danh sách bài.
cover: ha-giang.jpg  # không bắt buộc, ảnh trong public/img/
quote: Câu trích dẫn đáng nhớ (không bắt buộc)
---
Nội dung bài. Đoạn cách đoạn bằng một dòng trống.

1. **Tiêu đề mục.** Phân tích...
2. **Tiêu đề mục.** Phân tích...

> Câu trích dẫn

---
```

Nhật ký: tạo `content/nhat-ky/2026-12-20.md` với `date`, `space`, `source` (Từ Facebook / Viết trên blog) rồi vài dòng nội dung.

Rồi chạy `npm run build`. Nếu bài mới có ảnh bìa mới hoặc bạn muốn tạo ảnh chia sẻ cho bài đó, chạy `npm run images` (cần Python và Pillow: `pip install pillow`). Ảnh gốc để trong `src/img/`, script tự tạo bản WebP vào `public/img/` và ảnh chia sẻ 1200x630 vào `public/og/`. Bài chưa có ảnh chia sẻ riêng sẽ dùng ảnh mặc định. Lịch ô vuông, chuỗi ngày viết, RSS, sitemap, ô tìm kiếm tự cập nhật.

## Chạy thử và đưa lên mạng

```bash
npm install
npm run dev        # http://localhost:8787
npx wrangler login # đăng nhập Cloudflare (chỉ lần đầu, tự làm trên trình duyệt)
npm run deploy     # build + đưa lên Cloudflare Workers
```

Sau lần deploy đầu: Cloudflare → Workers & Pages → `nhattran-blog` → Settings → Domains & Routes → thêm `nhattran.life` (và `www.nhattran.life`). Nếu tên miền đang gắn vào dự án cũ, gỡ ở dự án cũ trước.

Cách tự động (giống PersonalOS): đưa thư mục này lên GitHub, vào Cloudflare → Workers & Pages → Create → Import a repository, build command `npm run build`, deploy command `npx wrangler deploy`. Mỗi lần `main` đổi, trang tự cập nhật.

## Đăng ký thư tuần (lưu email)

Mặc định form sẽ báo người đọc nhắn Zalo vì chưa có chỗ lưu email. Để lưu:

```bash
npx wrangler d1 create nhattran-blog
```

Dán `database_id` vào `wrangler.toml` (bỏ dấu `#` ở 4 dòng `[[d1_databases]]`), deploy lại. Bảng `subscribers` tự tạo. Xem danh sách:

```bash
npx wrangler d1 execute nhattran-blog --remote --command "SELECT * FROM subscribers ORDER BY created_at DESC"
```

## Việc tiếp theo

- Nối GenMastery OS: thêm kênh "Blog nhattran.life", bài duyệt xong tự ghi vào `content/` qua GitHub.
- Gửi thư tuần thật (Resend, Mailchimp hoặc ConvertKit) từ danh sách `subscribers`.

## Quà tặng, thống kê

- File quà: `public/files/checklist-15-phut-soat-quang-cao.pdf`. Bản gốc là `tools/qua-tang/checklist.html`; sửa xong thì in lại bằng Chrome:
  `google-chrome --headless --no-pdf-header-footer --print-to-pdf=public/files/checklist-15-phut-soat-quang-cao.pdf tools/qua-tang/checklist.html`
- Người đọc điền email ở hộp Thư tuần sẽ thấy nút tải checklist ngay. Email được lưu vào D1 (bảng `subscribers`).
- Trang tự đếm lượt xem, lượt bấm (Zalo, Facebook, hộp gợi ý giữa bài, nút trả lời, link ngoài) vào D1 (bảng `hits`). Không dùng cookie, không lưu IP.
- Xem số liệu ở `nhattran.life/thong-ke/` sau khi đặt mật khẩu: `npx wrangler secret put STATS_KEY`.
- Xuất danh sách email: `npx wrangler d1 execute nhattran-blog --remote --command "SELECT * FROM subscribers"`.
