# Hướng dẫn đóng góp

## Quy ước commit

Dùng Conventional Commits, mô tả ngắn gọn thay đổi bằng tiếng Anh và chia commit theo từng mục đích:

```text
<type>(<scope>): <summary>
```

Ví dụ: `feat(pos): add product search`, `fix(cart): preserve item quantity`, `docs: update setup guide`, `refactor(shared): extract form helpers`, `chore: update dependencies`.

Các type thường dùng: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `style`, `perf`, `build`, `ci`. Scope có thể bỏ nếu không cần. Dùng động từ chủ động, không dùng các message chung chung như `update`, `fix bug` hoặc `final`.

## Nhánh và pull request

- Tạo nhánh từ `master`: `feat/<ten-ngan>`, `fix/<ten-ngan>`, `docs/<ten-ngan>` hoặc `chore/<ten-ngan>`.
- Mỗi pull request tập trung vào một thay đổi; mô tả mục tiêu, phạm vi và cách kiểm tra.
- Chạy kiểm tra phù hợp trước khi gửi. Không commit `.env`, thông tin xác thực, dữ liệu người dùng hoặc thư mục build.
- Giữ nguyên cấu trúc `src/app`, `src/features` và `src/shared`; nếu cần chuyển file, cập nhật toàn bộ import liên quan.

## Kiểm tra

Dùng các script đã khai báo trong `package.json`, ví dụ `pnpm lint`, `pnpm build` và `pnpm dev`. Ghi rõ nếu chưa chạy được kiểm tra nào.