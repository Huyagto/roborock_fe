# Backend Requirements From FE

## Scope
- Tài liệu này tổng hợp nhu cầu backend nhìn từ frontend repo.
- Nguồn chính: `docs/ai-context/FE_API_USAGE_MAP.md`.
- Nếu FE không thể xác nhận chắc request/response shape từ code hiện có, ghi `backend verification needed`.

## Priority: check first

### P0 - Must verify first
- `/auth/login`
- `/auth/google`
- `/auth/me`
- `/auth/refresh`
- `/auth/events`
- `/client/branches`
- `/client/orders` `POST`
- `/payment/zalopay/create`
- `/payment/vnpay/create`
- `/workbench/import-receipts`
- `/tech/diagnostics`

### Why these are first
- Chúng ảnh hưởng trực tiếp tới login/session, checkout/payment, realtime auth sync, branch recommendation, và các màn workbench quan trọng.
- Đây cũng là nhóm có nguy cơ contract mismatch cao nhất từ FE side.

## Endpoint list FE needs

### Auth

| Endpoint | Method | FE request expects | FE response expects | Backend verification |
| --- | --- | --- | --- | --- |
| `/auth/login` | `POST` | credentials body, exact fields chưa chốt | `data.accessToken`, `data.refreshToken`, `data.user` | needed |
| `/auth/google` | `POST` | Google auth payload, exact fields chưa chốt | `data.accessToken`, `data.refreshToken`, `data.user` | needed |
| `/auth/register` | `POST` | register body, exact fields chưa chốt | success payload, có thể kèm session/user | needed |
| `/auth/forgot-password` | `POST` | `{ email }` | success/message | needed |
| `/auth/reset-password` | `POST` | reset token + password body | success/message | needed |
| `/auth/me` | `GET` | bearer token | user object, FE currently tolerates `data.user`, `data.account`, `data.profile`, hoặc direct object | needed |
| `/auth/logout` | `POST` | no special body | success optional | needed |
| `/auth/refresh` | `POST` | optional `{ refreshToken }` | `data.accessToken`, optional `data.refreshToken`, optional `data.user` | needed |
| `/auth/events` | `GET` SSE | bearer token | JSON events like `permission.changed`, `role.changed`, `session.revoked` | needed |

### Customer public / commerce

| Endpoint | Method | FE request expects | FE response expects | Backend verification |
| --- | --- | --- | --- | --- |
| `/client/products` | `GET` | query like `limit`, `view`, filters | array or `{ items }` or `{ data }` | partial |
| `/client/products/:slug` | `GET` | slug path param | product detail fields used by customer mappers | needed |
| `/client/categories` | `GET` | `limit`, filters | array or paged list | needed |
| `/client/banners` | `GET` | filter query | banner list | needed |
| `/client/videos` | `GET` | `sectionKey`, `limit`, filters | video list | needed |
| `/client/page-sections` | `GET` | `pageKey`, filters | section list | needed |
| `/client/page-sections/:sectionKey` | `GET` | section key path param | one section object, FE SSR treats 404 as `null` | needed |
| `/client/branches` | `GET` | may send `items`, `address`, optional `latitude`, `longitude` | branch list; FE usually takes first item as recommended branch | needed |
| `/client/orders` | `GET` | `limit`, `page`, `status`, `search`, `dateFrom`, `dateTo` | array or object with `items`, `total` or `meta.total` | needed |
| `/client/orders` | `POST` | `{ paymentMethod, shipping, items[{ productId, quantity }] }` | created order, FE uses `order.id` | needed |
| `/client/orders/:id` | `GET` | order id path param | order detail | needed |
| `/client/notifications` | `GET` | list query | notification list | needed |
| `/client/notifications/:id/read` | `PATCH` | empty body | updated/read success | needed |
| `/client/tickets` | `GET` | list query, often `limit` | ticket list | needed |
| `/client/tickets` | `POST` | support ticket body | created ticket | needed |
| `/payment/zalopay/create` | `POST` | `{ orderId, amount, description }` | `orderUrl` | needed |
| `/payment/vnpay/create` | `POST` | `{ orderId, amount, description }` | `paymentUrl` | needed |

### Profile / cart

| Endpoint | Method | FE request expects | FE response expects | Backend verification |
| --- | --- | --- | --- | --- |
| `/profiles` | `GET` | no body | array of profiles | needed |
| `/profiles/:id` | `GET` | id path param | profile object | needed |
| `/profiles` | `POST` | `{ phone, address, isDefault }` | success or created profile | needed |
| `/profiles/:id` | `PUT` | `{ phone, address, isDefault }` | updated profile | needed |
| `/profiles/:id` | `DELETE` | no body | success | needed |
| `/profiles/:id/set-default` | `PATCH` | empty body | success | needed |
| `/cart` | `GET` | no body | cart payload | needed |
| `/cart/items` | `POST` | `{ productId, quantity }` | updated cart/item | needed |
| `/cart/items` | `PATCH` | `{ productId, quantity }` | updated cart/item | needed |
| `/cart/items/:productId` | `DELETE` | product id path param | success | needed |
| `/cart` | `DELETE` | no body | success | needed |

### Content management

| Endpoint | Method | FE request expects | FE response expects | Backend verification |
| --- | --- | --- | --- | --- |
| `/content-management/products` | `GET/POST/PATCH/DELETE` | standard list/create/update/delete payloads | product management payloads | needed |
| `/content-management/products/:id/restore` | `POST` | no body | restored product | needed |
| `/content-management/products/:productId/variants` | `GET/POST` | variant list/create body | variant data | needed |
| `/content-management/product-variants/:variantId` | `PUT/DELETE` | variant body | updated variant | needed |
| `/content-management/categories` | `GET/POST/PATCH/DELETE` | category payload | category data | needed |
| `/content-management/banners` | `GET/POST/PATCH/DELETE` | banner payload | banner data | needed |
| `/content-management/videos` | `GET/POST/PATCH/DELETE` | video payload | video data | needed |
| `/content-management/page-sections` | `GET/POST/PATCH/DELETE` | section payload | section data | needed |
| `/content-management/page-sections/:sectionKey` | `GET/PUT` | section body | section object | needed |
| `/content-management/products/:productId/images` | `GET/POST` | image payload | product images | needed |
| `/content-management/products/images/:imageId` | `PUT/DELETE` | image body | updated image | needed |
| `/content-management/products/images/:imageId/primary` | `POST` | no body | success | needed |

### Access management

| Endpoint group | Method(s) | FE request expects | FE response expects | Backend verification |
| --- | --- | --- | --- | --- |
| `/access-management/roles`, `/roles/:id`, `/roles/:id/permissions` | `GET/POST/PATCH/PUT` | role CRUD + permission assignment payloads | roles with `id`, `name`, permission arrays/counts | needed |
| `/access-management/permissions`, `/permissions/tree` | `GET` | no complex body | permission list/tree | needed |
| `/access-management/users`, `/users/:id`, `/users/:id/role`, `/users/:id/branches` | `GET/POST/PATCH/PUT` | user update, role update, branch assignment payloads | user rows with role, branch, status data | needed |
| `/access-management/audit-logs`, `/activity-logs`, `/staff-change-history`, `/login-logs`, `/error-logs` | `GET` | pagination/filter query | paginated `{ items, pagination }` in several screens | needed |
| `/access-management/branches`, `/branches/:id` | `GET/POST/PATCH` | branch CRUD payloads | branch list/detail payloads | needed |

### Workbench / operations / staff

| Endpoint group | Method(s) | FE request expects | FE response expects | Backend verification |
| --- | --- | --- | --- | --- |
| `/workbench/overview`, `/branches`, `/notifications`, `/notifications/:id/read` | `GET/PATCH` | dashboard and notification requests | summary, branch list, notification list | needed |
| `/workbench/warehouses`, `/inventory`, `/inventory-history` | `GET` | list queries | inventory table data | needed |
| `/workbench/transfers`, `/transfers/:id/status` | `GET/POST/PATCH` | transfer create/status payloads | transfer data | needed |
| `/workbench/stocktakings`, `/stocktakings/:id/status` | `GET/POST/PATCH` | stocktaking payloads | stocktaking data | needed |
| `/workbench/faulty-products`, `/faulty-products/:id/status`, `/faulty-products/escalations` | `GET/POST/PATCH` | faulty case and escalation payloads | faulty case data | needed |
| `/workbench/shifts`, `/shifts/open`, `/shifts/:id`, `/shifts/:id/close`, `/shifts/:id/staffs` | `GET/POST/PATCH` | shift open/update/assign payloads | shift entities with branch and staff data | needed |
| `/workbench/pos-orders`, `/pos-orders/:id/status`, `/pos-sales` | `GET/POST/PATCH` | POS order/sale payloads | order and sale data | needed |
| `/workbench/warehouse-pick-requests`, `/warehouse-pick-requests/:type/:id/complete` | `GET/PATCH` | type/id driven completion | pick request list / completion result | needed |
| `/workbench/import-receipts` | `GET/POST` | import receipt payload | FE may expect both `items` and `suppliers` | needed |
| `/workbench/online-orders`, `/online-orders/:id/status`, `/online-orders/:id/details` | `GET/PATCH` | status/details update payloads | online order data and status/history | needed |
| `/workbench/customers` | `GET/POST/PATCH` | customer CRUD-ish payloads | customer records | needed |
| `/workbench/customer-tickets`, `/customer-tickets/:id/status` | `GET/POST/PATCH` | ticket payloads | ticket data | needed |
| `/workbench/procurement-requests`, `/procurement-requests/:id/status` | `GET/POST/PATCH` | procurement payloads | procurement request data | needed |
| `/workbench/bod-summary`, `/branch-reports/send` | `GET/POST` | summary/report payloads | BOD/operations summary data | needed |

### HR / tech / BOD direct

| Endpoint | Method | FE request expects | FE response expects | Backend verification |
| --- | --- | --- | --- | --- |
| `/hr/attendance` | `GET` | list query | attendance rows | needed |
| `/hr/payroll` | `GET` | list query | payroll rows | needed |
| `/hr/candidates` | `GET/POST` | candidate list/create payload | candidate rows / created candidate | needed |
| `/tech/appointments` | `GET` | list query | appointment rows | needed |
| `/tech/diagnostics` | `GET/POST` | diagnostics list/save payload | diagnostic list or `{ diagnostic, faultyProduct }` | needed |
| `/tech/escalations` | `POST` | escalation payload | optional `notifiedCount` | needed |
| `/tech/parts` | `GET` | list query | parts list | needed |
| `/bod/partners`, `/campaigns`, `/leads`, `/contracts`, `/performance` | `GET` | list query | BOD summary tables | needed |

## Endpoints missing backend verification

### Fully missing verification
- Most `/auth/*`
- Most `/client/*`
- All `/payment/*`
- All `/profiles*`
- All `/cart*`
- All `/content-management/*`
- All `/access-management/*`
- All `/workbench/*`
- All `/hr/*`
- All `/tech/*`
- All `/bod/*`

### Partially inferred by FE only
- `/client/products`
  - FE can tolerate array, `{ items }`, or `{ data }`
- `/auth/me`
  - FE can tolerate several user envelope shapes
- `/client/orders`
  - FE can tolerate `total` or `meta.total`

## Endpoints with contract mismatch risk

### High risk
- `/auth/me`
  - FE supports multiple shapes, nghĩa là contract chưa rõ.
- `/auth/refresh`
  - FE expects optional `refreshToken`, nhưng current FE logic không lưu refresh token mới trả về.
- `/auth/events`
  - SSE event schema và reconnect behavior chưa được FE/backend contract chốt rõ.
- `/client/branches`
  - FE gửi `items` + `address` + optional geolocation và lấy phần tử đầu tiên làm branch recommend.
- `/client/orders` `POST`
  - Checkout FE cần created order có `id` ngay sau create.
- `/payment/zalopay/create`
  - FE cần chính xác field `orderUrl`.
- `/payment/vnpay/create`
  - FE cần chính xác field `paymentUrl`.
- `/workbench/import-receipts`
  - FE có chỗ kỳ vọng response chứa cả `items` và `suppliers`.
- `/tech/diagnostics`
  - FE chấp nhận response là diagnostic object hoặc `{ diagnostic, faultyProduct }`.

### Medium risk
- `/client/products`
  - Cùng lúc tồn tại legacy `/products` path trong repo ở layer cũ.
- `/client/page-sections/:sectionKey`
  - FE SSR coi 404 là `null`, backend nên confirm đây là behavior chuẩn.
- `/access-management/*`
  - FE phụ thuộc role/permission naming rất nhiều.
- `/workbench/*/status`
  - Status enum mismatch sẽ làm hỏng badge, filter, action flow.

## Backend check priority order

1. Auth contract
   - `/auth/login`
   - `/auth/me`
   - `/auth/refresh`
   - `/auth/events`
2. Checkout / payment contract
   - `/client/branches`
   - `/client/orders` `POST`
   - `/payment/zalopay/create`
   - `/payment/vnpay/create`
3. Customer account / post-purchase contract
   - `/profiles*`
   - `/client/orders` `GET`
   - `/client/tickets*`
   - `/client/notifications*`
4. RBAC / access management contract
   - `/access-management/*`
   - role / permission naming
5. Workbench critical lists and transitions
   - `/workbench/import-receipts`
   - `/workbench/online-orders*`
   - `/workbench/customer-tickets*`
   - `/workbench/*/status`
6. Tech / diagnostics contract
   - `/tech/diagnostics`
   - `/tech/escalations`
7. Content management contract
   - `/content-management/*`

## Backend questions to answer
- `/auth/me` trả về canonical shape nào?
- `/auth/refresh` có luôn trả refresh token mới không?
- SSE `/auth/events` có event schema chính thức và reconnect policy không?
- `/client/branches` nhận `items` dưới dạng gì: JSON string query, repeated params, hay cấu trúc khác?
- `/client/orders` create có luôn trả `id` không?
- Payment endpoints có field chính xác là `orderUrl` và `paymentUrl` không?
- `/workbench/import-receipts` response có nên chứa `suppliers` cùng list không?
- `/tech/diagnostics` save trả về diagnostic object hay wrapper object?
- Role names và permission keys nào là canonical, có đảm bảo stable không?
