# Frontend architecture

## Mục tiêu

Mã nguồn frontend được tổ chức theo feature và business capability. File phải nằm gần nơi sử dụng nhất; chỉ đưa lên `shared` khi nó độc lập với feature và có từ hai feature sử dụng thực tế.

## Quy ước thư mục

```text
src/
├── app/                 # Next.js routes, layouts, loading và error boundaries
├── features/
│   └── <feature>/
│       ├── api/         # Transport chỉ thuộc feature
│       ├── components/  # UI dùng bởi nhiều màn hình trong cùng feature
│       ├── hooks/       # Hook dùng bởi nhiều màn hình trong cùng feature
│       ├── model/       # Hàm thuần, selector, schema và constants
│       └── <screen>/    # UI và logic chỉ thuộc một màn hình
└── shared/
    ├── api/             # HTTP client và response primitives không phụ thuộc feature
    ├── config/          # Cấu hình toàn ứng dụng
    ├── lib/             # Hàm thuần dùng xuyên feature
    ├── ui/              # UI primitives dùng xuyên feature
    └── validation/      # Schema và validation primitives dùng xuyên feature
```

Các nhóm trên chỉ được tạo khi có nội dung. Không tạo barrel `index.js`, thư mục rỗng hoặc lớp tương thích chỉ để giữ import cũ.

## Quy tắc phụ thuộc

1. `app` được import từ `features` và `shared`.
2. `features` được import từ `shared`.
3. Một feature chỉ được phụ thuộc feature khác qua module có chủ đích; không import nội bộ sâu để tái sử dụng ngẫu nhiên.
4. `shared` không được import từ `features` hoặc `app`.
5. View không gọi transport của domain khác. Logic phối hợp nhiều domain nằm ở shell/controller cấp trên.
6. Model thuần không import React, icon hoặc UI component. Nếu cần React thì phải là hook; nếu cần icon thì phải là presentation config.

## Quy tắc đặt tên

- Thư mục: `kebab-case`.
- React component: `PascalCase.jsx`.
- Hook: `useName.js`.
- Hàm thuần: `camelCase.js`, hậu tố theo vai trò như `Model`, `Selectors`, `Schema`, `Config`.
- CSS module colocate cùng component sở hữu nó.
- Stylesheet bề mặt dùng bởi một feature phải nằm trong feature đó; `shared/ui` chỉ chứa style của primitive dùng xuyên feature.
- Không dùng tên chung chung như `utils`, `helpers`, `shared` nếu có thể đặt theo business concept cụ thể.

## Tiêu chí hoàn thành refactor

- Không còn controller hoặc component làm việc cho nhiều business domain không liên quan.
- API, hook và model feature-specific được colocate với domain sở hữu.
- Không còn formatter, normalizer hoặc schema chung bị định nghĩa lặp lại.
- Không có thư mục rỗng, import qua lớp alias cũ hoặc dependency ngược từ shared vào feature.
- `npm run check:text`, `npm run lint`, `npm run build` và kiểm thử runtime các luồng chính đều đạt.

Các ranh giới có thể kiểm tra tĩnh được khóa bằng `npm run check:architecture`. Lệnh này phát hiện dependency ngược từ `shared`, model phụ thuộc React/UI, barrel file, thư mục rỗng, tên thư mục sai chuẩn và các đường dẫn legacy đã giải thể.
