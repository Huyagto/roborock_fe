# Roborock Workbench

Giao diện web nội bộ cho các tác vụ POS và vận hành cửa hàng. Sản phẩm hướng đến trải nghiệm nhanh, rõ ràng cho nhân viên tại quầy. Mô tả mục tiêu sản phẩm và nguyên tắc UX nằm trong [`PRODUCT.md`](PRODUCT.md).

## Công nghệ

- Next.js 16, React 19
- Tailwind CSS 4
- pnpm workspace

## Bắt đầu

Yêu cầu Node.js và pnpm. Cài dependencies, sau đó chạy ứng dụng:

```bash
pnpm install
pnpm dev
```

Các lệnh kiểm tra và build:

```bash
pnpm lint
pnpm build
```

Xem các script mới nhất trong [`package.json`](package.json).

## Cấu trúc

```text
src/
├── app/       # Route và khung ứng dụng Next.js
├── features/  # Tính năng theo nghiệp vụ
└── shared/    # Thành phần và tiện ích dùng chung
```

## Đóng góp

Quy ước nhánh, pull request và commit được ghi trong [`CONTRIBUTING.md`](CONTRIBUTING.md).