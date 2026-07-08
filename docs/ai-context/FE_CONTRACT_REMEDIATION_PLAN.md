# FE Contract Remediation Plan

## Summary
- Mục tiêu: giảm contract ambiguity ở frontend, bám canonical backend contract đã quan sát được trong `FE_BE_CONTRACT_GAP_ANALYSIS.md`, và chỉ giữ compatibility tạm thời ở các endpoint chưa freeze hoàn toàn.
- Phạm vi: frontend repo only.
- Không đổi backend implementation trong repo này.
- Mặc định chọn:
  - `content-management`: FE align theo BE current contract.
  - `tech/*`: FE giữ compatibility tạm thời trong lúc backend chuẩn hóa dần.

## Canonical contracts FE should lock to

### Auth
- `/auth/login`
  - Expect canonical envelope: `data.accessToken`, `data.refreshToken`, `data.user`.
- `/auth/google`
  - Expect request body canonical là `{ token }`.
  - Response canonical giống login.
- `/auth/me`
  - Canonical user DTO nằm trực tiếp ở `response.data`.
  - Fallback cũ cho `data.user`, `data.account`, `data.profile` chỉ giữ tạm thời và phải có comment TODO xóa.
- `/auth/refresh`
  - Expect canonical envelope: `data.accessToken`, `data.refreshToken`, `data.user`.
  - FE phải lưu refresh token mới nếu backend luôn rotate refresh token.
- `/auth/events`
  - FE support tối thiểu 3 event types:
    - `permission.changed`
    - `role.changed`
    - `session.revoked`

### Checkout / payment
- `/client/branches`
  - Canonical query contract: FE gửi `items`, `address`, optional `latitude`, `longitude`.
  - FE không tự phát minh thêm format khác ngoài format backend xác nhận.
- `/client/orders` `POST`
  - FE yêu cầu created order phải có `id`.
  - Nếu thiếu `id`, fail-fast với error message rõ ràng thay vì tiếp tục flow.
- `/payment/zalopay/create`
  - Canonical redirect field: `data.orderUrl`.
- `/payment/vnpay/create`
  - Canonical redirect field: `data.paymentUrl`.

### Content management
- FE phải align với BE current contract:
  - restore product: `PATCH /content-management/products/:id/restore`
  - update variant: `PATCH /content-management/product-variants/:variantId`
  - product images path: `/content-management/product-images/:imageId`
  - set primary image: `PATCH /content-management/product-images/:imageId/set-primary`
  - page sections: model hiện tại là `GET` list, `GET` by key, `PATCH` by key
- FE không giữ song song contract cũ và mới lâu dài.

## Implementation plan

### 1. Auth hardening
- Update auth parsing logic để coi `response.data` là canonical user DTO cho `/auth/me`.
- Giữ compatibility fallback trong `AuthContext` với comment TODO rõ ràng: remove after BE contract freeze.
- Update refresh flow để:
  - ghi đè access token mới
  - persist refresh token mới nếu backend trả về
  - persist user mới nếu backend trả về
- Ghi rõ trong code comment các SSE events mà FE đang phản ứng:
  - `permission.changed` -> refresh user
  - `role.changed` -> refresh user
  - `session.revoked` -> logout

### 2. Checkout / payment contract enforcement
- Chuẩn hóa request builder cho `/client/branches` tại customer checkout flow.
- Thêm guard rõ ràng sau create order:
  - nếu response không có `id`, throw contract mismatch error.
- Chuẩn hóa payment redirect extraction:
  - ZaloPay chỉ nhận `orderUrl`
  - VNPay chỉ nhận `paymentUrl`
- Nếu field không khớp:
  - show explicit contract mismatch error
  - không thêm fallback field name tùy tiện

### 3. Content API realignment
- Update `contentApi` để dùng method/path đúng với BE current contract.
- Điều chỉnh image endpoints sang namespace `product-images`.
- Điều chỉnh page-section operations về GET/PATCH-by-key model.
- Xóa assumption rằng page sections có full CRUD list endpoint nếu BE chưa cung cấp.

### 4. Compatibility layer boundaries
- `/client/orders` list:
  - tiếp tục tolerate current list shape như `{ items, total }`
  - vẫn giữ support cho `meta.total` trong giai đoạn transition nếu đang có
- `/tech/diagnostics` POST:
  - tolerate raw diagnostic object hoặc `{ diagnostic, faultyProduct }`
  - comment rõ đây là temporary compatibility path
- `/workbench/import-receipts`:
  - nếu response thiếu `suppliers`, FE degrade gracefully về empty list thay vì crash
  - nếu response thiếu `items`, FE fallback về empty rows + báo lỗi thân thiện

### 5. RBAC contract hardening
- Gom các hard-coded role/permission assumptions thành một audit checklist trong docs hoặc comment tập trung.
- Không thay đổi behavior redirect/menu hiện tại trước khi role names canonical được backend xác nhận.
- Đánh dấu các cụm risk cao:
  - dashboard path mapping
  - Staff-manageable roles
  - tech escalation target role enums

## Files likely involved
- `src/components/login/AuthContext.jsx`
- `src/shared/api/client.js`
- `src/features/customer/checkout/CheckoutPage/CheckoutPage.jsx`
- `src/features/workbench/api/contentApi.js`
- `src/features/workbench/views/RoleWorkbenchPage.jsx`
- `src/features/workbench/api/techApi.js`

## Test plan

### Auth
- Login thành công và lưu đủ token/user.
- Refresh token rotation không làm mất phiên.
- `/auth/me` đọc được canonical `response.data`.
- SSE:
  - `permission.changed` làm refresh user
  - `role.changed` làm refresh user
  - `session.revoked` làm logout

### Checkout / payment
- Branch recommendation hoạt động với:
  - chỉ address
  - address + geolocation
- COD create order trả `id` và redirect success page đúng.
- ZaloPay redirect dùng đúng `orderUrl`.
- VNPay redirect dùng đúng `paymentUrl`.
- Nếu order/payment field thiếu, FE hiện error rõ ràng.

### Content management
- Restore product gọi đúng `PATCH`.
- Update variant gọi đúng `PATCH`.
- Update image gọi đúng path `product-images`.
- Set primary image gọi đúng `PATCH /set-primary`.
- Edit page section dùng GET/PATCH-by-key flow đúng.

### Workbench / tech compatibility
- Import receipts không crash khi thiếu `suppliers`.
- Diagnostics save vẫn hoạt động với response wrapper hoặc raw object.

## Acceptance criteria
- FE không còn gọi sai method/path ở `content-management`.
- FE auth parsing ưu tiên canonical shapes thay vì fallback mơ hồ.
- Checkout/payment fail-fast nếu contract mismatch ở field quan trọng.
- Compatibility chỉ còn ở các điểm đã chỉ định, không lan thêm sang endpoint khác.

## Assumptions
- Backend hiện tại là canonical source of truth cho `content-management`.
- Backend sẽ tiếp tục dùng:
  - `/auth/me` -> user DTO trong `data`
  - `/payment/zalopay/create` -> `data.orderUrl`
  - `/payment/vnpay/create` -> `data.paymentUrl`
- `tech/*` chưa được normalize hoàn toàn trong ngắn hạn nên FE cần giữ compatibility tạm thời.
