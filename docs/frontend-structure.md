# Quy ước cấu trúc frontend

## Mục tiêu

Code được đặt theo **feature sở hữu nghiệp vụ**, sau đó mới chia theo vai trò kỹ thuật. Không tạo thư mục mới chỉ để chứa một file nếu file đó đã có một nơi sở hữu rõ ràng.

## Cấu trúc chuẩn

```text
src/
  app/                         # Next.js routes; page/layout mỏng
  features/
    <feature>/
      api/                     # API adapter của feature
      components/              # UI dùng lại trong feature
      domain/                  # constant/rule thuần nghiệp vụ
      hooks/                   # state, side effect, workflow có tên
      layout/                  # shell/layout riêng của feature
      sections/<domain>/       # section màn hình theo domain
      utils/                   # helper thuần, không React
      view-models/             # selector/transform dữ liệu cho view
      views/                   # page container/orchestration
        renderers/             # chỉ route section -> section component
  shared/
    api/                       # HTTP client và resource dùng chung
    config/                    # registry/navigation/access config
    lib/                       # helper không thuộc feature cụ thể
```

## Dependency direction

```text
app -> feature/views -> feature/hooks + feature/sections
feature/hooks -> feature/api + feature/domain + feature/utils
feature/sections -> feature/components + feature/view-models
feature/* -> shared/*
```

- `page.js/page.jsx` chỉ kết nối route với feature view; không đặt workflow hay gọi API trực tiếp.
- `views` điều phối dữ liệu và section; không chứa JSX lớn của từng nghiệp vụ.
- `views/renderers` chỉ chọn section phù hợp. Business action phải ở hook; UI phải ở `sections/<domain>`.
- API nội bộ đi qua feature API module và `src/shared/api/client.js`/`resource.js`; không gọi `fetch` trực tiếp trong component.
- Helper chỉ dùng cho một domain đặt cạnh domain đó. Chỉ đưa vào `shared` khi có ít nhất hai feature độc lập sử dụng.
- Tránh barrel `index.js` ở feature mới nếu không tạo public API ổn định; ưu tiên import trực tiếp để dependency dễ truy vết.

## Quy tắc đặt file mới

Trước khi tạo file, trả lời theo thứ tự:

1. Feature nào sở hữu hành vi này?
2. Đây là API, state/workflow, view, section UI, hay pure helper?
3. Đã có thư mục cùng vai trò trong feature chưa?
4. File có thực sự dùng chung giữa nhiều feature không? Nếu chưa, không đặt vào `shared`.

## Audit hiện trạng

Các thư mục legacy `src/components`, `src/hooks` và `src/services` đã được loại bỏ. Feature mới không được tái tạo các thư mục gốc này.

- Component React dùng PascalCase; hook dùng `useXxx`.
- Model thuần dùng hậu tố `Model.js`; view-model dùng `ViewModel.js` hoặc đặt trong `view-models/`.
- Không tạo barrel `index.js` chỉ để re-export một module.
- Page-level component được colocate với CSS, view và model của chính page đó.
- Admin shell và feedback dùng chung thuộc `src/shared/ui`; không đặt trong một feature cụ thể.
## Checklist review

- Route và API contract không đổi.
- Không import ngược từ `shared` vào `features` hoặc từ section này vào section domain khác.
- Page/view không tăng thêm workflow có thể đặt tên thành hook.
- Renderer không triển khai business logic.
- Manual test ghi rõ route, persona/permission, loading, error và success state.
