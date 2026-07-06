# BE Contract Remediation Plan

## Summary
- Mục tiêu: backend trở thành source of truth duy nhất cho method/path/request/response mà FE đang phụ thuộc.
- Nguồn tham chiếu chính:
  - `docs/ai-context/BACKEND_REQUIREMENTS_FROM_FE.md`
  - `docs/ai-context/FE_BE_CONTRACT_GAP_ANALYSIS.md`
- Phạm vi file này là kế hoạch cho backend team; frontend repo không triển khai backend code.
- Mặc định chọn:
  - giữ BE current contract làm canonical cho `content-management`
  - chuẩn hóa dần `tech/*` về envelope chuẩn repo-wide

## Priority order
1. Auth contract freeze
2. Checkout / payment contract
3. Content-management canonical contract publish
4. Missing `client/orders` filters
5. `tech/*` response normalization
6. Workbench response shape confirmation
7. RBAC naming freeze

## Implementation plan

### 1. Auth contract freeze
- Chốt và document canonical request/response cho:
  - `POST /auth/google`
  - `POST /auth/reset-password`
  - `GET /auth/me`
  - `POST /auth/refresh`
  - `GET /auth/events`
- Canonical decisions cần rõ:
  - `/auth/google` request body là `{ token }`
  - `/auth/me` trả user DTO trực tiếp trong `data`
  - `/auth/refresh` luôn hay không luôn rotate refresh token
  - `/auth/events` event schema cụ thể và reconnect/token-expiry behavior
- Deliverable:
  - contract doc hoặc API map backend được cập nhật
  - examples cho request/response/event payload

### 2. Payment / checkout fixes
- Protect:
  - `POST /payment/zalopay/create`
  - `POST /payment/vnpay/create`
  - bằng auth middleware hoặc cơ chế auth tương đương
- Xác nhận canonical response fields:
  - ZaloPay -> `data.orderUrl`
  - VNPay -> `data.paymentUrl`
- Xác nhận `POST /client/orders` luôn trả created order có `id`.
- Chốt canonical query format cho `GET /client/branches`:
  - đặc biệt field `items`
  - format geolocation fields

### 3. Content-management contract decision
- Giữ BE current contract làm canonical.
- Publish/refresh docs backend để phản ánh chính xác:
  - `PATCH /content-management/products/:id/restore`
  - `PATCH /content-management/product-variants/:variantId`
  - `GET /content-management/page-sections`
  - `GET /content-management/page-sections/:key`
  - `PATCH /content-management/page-sections/:key`
  - `PATCH /content-management/product-images/:imageId`
  - `PATCH /content-management/product-images/:imageId/set-primary`
- Không để FE-expected aliases trở thành canonical nếu team không chủ động support compatibility.
- Nếu muốn migration mềm:
  - thêm alias endpoints tạm thời
  - ghi rõ deprecation timeline

### 4. Missing filter support
- `GET /client/orders`
  - thêm optional `search`
  - thêm optional `dateFrom`
  - thêm optional `dateTo`
  - giữ nguyên response shape hiện tại nếu có thể
- `GET /client/tickets`
  - quyết định rõ chỉ hỗ trợ `limit` hay mở thêm filter
  - nếu không mở thêm thì document rõ là intentional limitation

### 5. Response envelope normalization
- Chuẩn hóa nhóm `tech/*` về `{ success, message, data }`
  - `/tech/appointments`
  - `/tech/diagnostics`
  - `/tech/escalations`
  - `/tech/parts`
- Nếu không thể đổi ngay tất cả:
  - publish canonical response shape per endpoint
  - versioning/migration note cho FE
- Chốt rõ `POST /tech/diagnostics` trả:
  - wrapper `{ diagnostic, faultyProduct }` trong `data`
  - hoặc direct raw object
  - nhưng chỉ một canonical shape

### 6. Workbench response confirmation
- Xác nhận shape của `GET /workbench/import-receipts`
  - có/không có `suppliers`
  - nếu có thì structure chuẩn là gì
- Xác nhận endpoint nào trả:
  - raw arrays
  - `{ items, pagination }`
  - `{ items, total }`
- Freeze status enums cho:
  - online orders
  - tickets
  - transfers
  - stocktakings
  - faulty products
  - procurement requests

### 7. RBAC naming freeze
- Freeze canonical role names.
- Freeze canonical permission keys.
- Đồng bộ docs backend với permission catalog/seed thực tế.
- Gắn note rằng FE đang phụ thuộc trực tiếp vào các string này cho redirect/menu/rendering.

## Public contract changes to publish
- Auth event schema cho `/auth/events`
- Auth reset-password request shape
- Auth refresh token rotation rule
- Branch recommendation query contract
- Payment redirect field names
- `client/orders` filter support
- Content-management canonical method/path matrix
- Tech envelope canonical shape
- Workbench import-receipts canonical response shape

## Test plan

### Auth
- `/auth/google` với body đúng canonical shape
- `/auth/reset-password` với payload canonical
- `/auth/me` trả đúng user DTO trong `data`
- `/auth/refresh` rotate token đúng như docs
- `/auth/events` phát đúng event types đã document

### Checkout / payment
- Payment create endpoints yêu cầu auth
- ZaloPay trả `data.orderUrl`
- VNPay trả `data.paymentUrl`
- `POST /client/orders` trả object có `id`
- `GET /client/branches` xử lý đúng `items`, `address`, `latitude`, `longitude`

### Content-management
- Restore product qua `PATCH`
- Update variant qua `PATCH`
- Page sections GET/PATCH-by-key đúng contract
- Product image update và set-primary đúng path/method canonical

### Customer lists
- `GET /client/orders` hỗ trợ `status`, `search`, `dateFrom`, `dateTo`
- `GET /client/tickets` behavior documented và test đúng với filter support hiện có

### Tech / workbench
- `tech/*` trả đúng envelope canonical đã chốt
- `GET /workbench/import-receipts` trả đúng shape documented
- Status enums không lệch giữa API responses và docs

## Acceptance criteria
- Không còn mismatch method/path lớn ở `content-management`.
- Auth/payment/branch recommendation có contract docs chính thức.
- `client/orders` hỗ trợ đủ filter mà FE đã dùng.
- `tech/*` không còn là vùng response “ngoại lệ” không được document.
- Workbench critical responses có shape ổn định và được publish rõ.

## Assumptions
- Backend team đồng ý giữ current BE contract làm canonical cho `content-management`.
- Backend team muốn dần chuẩn hóa `tech/*` về envelope chuẩn repo-wide.
- Bất kỳ alias compatibility nào, nếu được thêm, chỉ là tạm thời và phải có deprecation plan.
