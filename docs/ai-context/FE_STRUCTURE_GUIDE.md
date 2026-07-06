# FE Structure Guide

## Current structure
- Route entrypoints đặt trong `src/app`.
- Feature code ưu tiên đặt dưới `src/features/<domain>`.
- Shared runtime code đặt trong `src/shared`.
- Generic / legacy hooks và services hiện còn ở `src/hooks` và `src/services`.

## Recommended conventions based on this repo

### Pages / routes
- App Router page chỉ nên:
  - compose layout/sections
  - lấy initial server data nếu là server component
  - chuyển props xuống feature view
- Không nhồi business logic lớn vào file `page.js` nếu có thể đặt ở feature folder.

### Components
- Page-level component nên nằm trong feature folder riêng, ví dụ:
  - `src/features/customer/orders/OrdersPage`
  - `src/features/customer/profile/ProfilePage`
- Subcomponents nên colocate gần page/feature đang dùng.

### Hooks
- Hook chỉ phục vụ một feature nên đặt tại `src/features/<feature>/hooks`.
- Chỉ giữ hook ở `src/hooks` nếu thực sự dùng chung nhiều domain.
- Tránh tạo hook mới trong `src/hooks` cho logic chỉ thuộc customer/workbench riêng lẻ.

### Services / API layer
- API calls nên đi qua:
  - `src/shared/api/client.js`
  - `src/shared/api/resource.js`
  - feature-local API modules như `customerApi.js`, `profileApi.js`, `workbenchApi.js`, `permissionsApi.js`
- Không nên gọi `fetch` trực tiếp trong page/component nếu endpoint là API nội bộ và project đã có api client.
- Ngoại lệ hợp lý:
  - external APIs như Google Maps / provinces API
  - server-side fetch có chủ đích trong `customerServerData.js`

### Endpoint registry
- Endpoint string nên khai báo tập trung trong `src/shared/api/endpoints.js`.
- Nếu thêm endpoint nội bộ mới, ưu tiên thêm vào registry trước rồi dùng từ feature API module.
- Không rải hard-coded endpoint string trong page/component.

### RBAC / navigation
- Permission checks nên qua:
  - `usePermissions`
  - `shared/lib/access`
  - `shared/config/routeAccess`
  - `shared/config/moduleRegistry`
- Tránh check role string trực tiếp trong component render nếu có thể suy ra từ permission.

## Preferred file placement

| Loại file | Nên đặt |
| --- | --- |
| route/page | `src/app/...` |
| page view | `src/features/<domain>/<PageName>` |
| feature section | `src/features/<domain>/<section-or-component>` |
| feature hook | `src/features/<domain>/hooks` |
| feature API module | `src/features/<domain>/api` |
| shared HTTP client | `src/shared/api` |
| RBAC config | `src/shared/config` + `src/shared/lib` |

## Anti-patterns already visible in repo
- Coexistence giữa legacy `src/services/product.service.js` và newer feature API layer.
- Một số component gọi `fetch` trực tiếp dù repo đã có API client.
- Một số FE modules encode role names trực tiếp thay vì chỉ dựa trên permissions.
- `RoleWorkbenchPage.jsx` đang ôm quá nhiều logic loading/state/action trong một file lớn.

## Guidance for future Codex tasks
- Ưu tiên sửa trong feature-local folder trước khi đụng shared layer.
- Nếu cần thêm API nội bộ mới, thêm qua feature API module + endpoint registry.
- Không tạo backend adapter/module trong repo này.
- Không sửa route public/admin/staff trừ khi task nói rõ.
- Nếu phải thay contract request/response nhưng repo không có backend xác nhận, ghi `backend verification needed`.
