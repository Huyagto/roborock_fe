---
name: RoboPremium Operations Console
description: A calm, high-clarity multi-role operations interface.
colors:
  accent-red: "#ef233c"
  accent-red-deep: "#c81e32"
  ink: "#0f172a"
  ink-strong: "#111827"
  text-muted: "#475569"
  text-subtle: "#64748b"
  canvas: "#f8fafc"
  surface: "#ffffff"
  border: "#e2e8f0"
  border-strong: "#cbd5e1"
  success: "#166534"
  warning: "#b45309"
  danger: "#b91c1c"
typography:
  headline:
    fontFamily: "Noto Sans, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "Noto Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "Noto Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.5
  label:
    fontFamily: "Noto Sans, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.3
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    backgroundColor: "{colors.ink-strong}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
---

# Design System: RoboPremium Operations Console

## Overview

**Creative North Star: "The Operations Desk"**

Một bàn làm việc số điềm tĩnh, nơi thông tin, trách nhiệm và action tiếp theo luôn rõ. Hệ thống dùng mật độ có kiểm soát, typography sắc nét và cấu trúc phẳng theo tinh thần Vercel Dashboard. Đỏ RoboPremium chỉ dành cho primary action hoặc cảnh báo quan trọng; không dùng để trang trí.

Đây là công cụ làm việc dài giờ, không phải trang trình diễn. Phân cấp đến từ tiêu đề, nhóm hàng, khoảng trắng và divider; container chỉ xuất hiện khi thật sự gom một đơn vị nghiệp vụ.

## Colors

Palette trung tính lạnh giúp đọc lâu, với đỏ thương hiệu dùng tiết chế.

- **Robo Red** (`#ef233c`): primary action có tính thương hiệu và focus có chủ đích.
- **Operational Ink** (`#0f172a`, `#111827`): nội dung và hành động chính.
- **Quiet Canvas** (`#f8fafc`) và **Surface** (`#ffffff`): phân tầng nền không cần shadow.
- **Slate Text** (`#475569`, `#64748b`): nội dung phụ vẫn đạt khả năng đọc.
- Semantic success/warning/danger luôn đi kèm nhãn hoặc icon, không chỉ có màu.

## Typography

Một sans-serif duy nhất cho toàn bộ product UI. Tiêu đề 20px, section title 16px, body 14px và label 12px; không dùng display type hoặc heading quá lớn trong màn hình nghiệp vụ. Nội dung mô tả dài giới hạn khoảng 70ch; bảng dữ liệu được phép rộng hơn.

## Elevation

Flat-by-default. Dùng canvas/surface và divider để thể hiện lớp. Shadow chỉ dành cho drawer, popover hoặc dialog đang nổi trên luồng làm việc; không ghép border 1px với shadow mềm rộng trên card tĩnh.

## Components

- **Buttons:** radius 8px, cao tối thiểu 36–40px; primary màu ink hoặc Robo Red theo ngữ cảnh, có focus-visible rõ.
- **Inputs:** nền trắng, border slate, radius 8px; label luôn tồn tại, error đặt sát field.
- **Tables/queues:** là pattern mặc định cho danh sách quản lý; sticky header khi dài, action đặt cuối dòng.
- **Status chips:** pill nhỏ được phép vì là nhãn trạng thái; luôn có text rõ.
- **Containers:** radius 8–12px tối đa. Ưu tiên section phẳng và divider trước card.
- **Navigation:** active state bằng nền trung tính và chữ đậm; badge chỉ dành cho số việc cần xử lý.

## Do's and Don'ts

### Do:

- **Do** đưa action hợp lệ tiếp theo gần trạng thái hiện tại.
- **Do** dùng table, split pane hoặc detail drawer cho nghiệp vụ nhiều dòng.
- **Do** giữ keyboard focus, loading, empty, error và disabled state nhất quán.
- **Do** giữ đỏ thương hiệu dưới khoảng 10% diện tích màn hình vận hành.

### Don't:

- **Don't** lạm dụng card, bo góc lớn, gradient, glassmorphism hoặc shadow mềm rộng.
- **Don't** tạo hero metric, eyebrow uppercase hoặc grid card giống nhau cho dashboard nghiệp vụ.
- **Don't** dùng animation trang trí; motion chỉ phản hồi thay đổi trạng thái trong 150–250ms.
- **Don't** giấu action quan trọng trong nhiều modal hoặc menu lồng nhau.
- **Don't** dùng màu đơn độc để diễn đạt trạng thái.
