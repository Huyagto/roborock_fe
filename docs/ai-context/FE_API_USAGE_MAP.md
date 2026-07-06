# FE API Usage Map

## Scope note
- Chỉ map endpoint đang được FE gọi.
- Nếu request/response shape không thể xác nhận chắc chắn từ FE code, ghi `backend verification needed`.
- Ngoài API nội bộ, FE còn gọi external APIs cho tỉnh/thành và Google Places.

## Shared conventions
- Main client base: `src/shared/api/client.js`
  - Base URL: `process.env.NEXT_PUBLIC_API_URL || "/api"`
  - Auth: `Authorization: Bearer <token>` từ localStorage nếu có
  - Refresh flow: `POST /auth/refresh`
- Server-side customer data loader: `src/features/customer/api/customerServerData.js`
  - Base URL: `process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"`
  - Đây là base khác với client-side layer, cần backend/environment verification.

## Auth endpoints

| Endpoint | Method | FE callers | Request | Response FE expects | Note |
| --- | --- | --- | --- | --- | --- |
| `/auth/login` | `POST` | `src/components/login/LoginPage.jsx` | credentials body, exact fields backend verification needed | `data.accessToken`, `data.refreshToken`, `data.user` | backend verification needed |
| `/auth/google` | `POST` | `src/components/login/LoginPage.jsx` | Google auth payload, backend verification needed | `data.accessToken`, `data.refreshToken`, `data.user` | backend verification needed |
| `/auth/register` | `POST` | `src/components/login/LoginPage.jsx` | register body, backend verification needed | success payload; user session may follow | backend verification needed |
| `/auth/forgot-password` | `POST` | `src/components/login/ForgotPasswordPage.jsx` | `email` | success/message | backend verification needed |
| `/auth/reset-password` | `POST` | `src/components/login/ForgotPasswordPage.jsx` | token + password body | success/message | backend verification needed |
| `/auth/me` | `GET` | `src/components/login/AuthContext.jsx` | auth header from token | user object or `data.user/account/profile` | FE supports multiple shapes |
| `/auth/logout` | `POST` | `src/components/login/AuthContext.jsx` | none | success optional | backend verification needed |
| `/auth/refresh` | `POST` | `src/shared/api/client.js` | optional `{ refreshToken }` | `data.accessToken`, optional `data.refreshToken`, optional `data.user` | FE currently removes refresh token instead of saving returned one |
| `/auth/events` | `GET` SSE | `src/features/realtime/client/realtimeClient.js` | bearer token header | JSON events, including `permission.changed`, `role.changed`, `session.revoked` | event schema backend verification needed |

## Customer public / commerce endpoints

| Endpoint | Method | FE callers | Request params/body | Response FE expects | Note |
| --- | --- | --- | --- | --- | --- |
| `/client/products` | `GET` | `customerApi.js`, `customerServerData.js` | query often includes `limit`, `view`, filters | array or `{ items }` list | FE normalizes array / `items` / `data` |
| `/client/products/:slug` | `GET` | `customerApi.js`, `customerServerData.js` | path slug | product detail fields mapped by `customerMappers` | backend verification needed |
| `/client/categories` | `GET` | `customerApi.js`, `customerServerData.js` | `limit`, filters | array or paged list | backend verification needed |
| `/client/banners` | `GET` | `customerApi.js` | query filters | banner list | backend verification needed |
| `/client/videos` | `GET` | `customerApi.js`, `customerServerData.js` | query with `sectionKey`, `limit` | video list | backend verification needed |
| `/client/page-sections` | `GET` | `customerApi.js`, `customerServerData.js` | `pageKey`, filters | section list | backend verification needed |
| `/client/page-sections/:sectionKey` | `GET` | `customerApi.js`, `customerServerData.js` | path section key | one section object or 404 -> `null` in SSR loader | FE handles 404 specially |
| `/client/branches` | `GET` | `customerApi.js`, `customerServerData.js`, `CheckoutPage.jsx` | may include `items`, `address`, `latitude`, `longitude` | branch list; FE often uses first item only | branch match algorithm backend verification needed |
| `/client/orders` | `GET` | `customerApi.js` | `limit`, `page`, `status`, `search`, `dateFrom`, `dateTo` | array or object with `items`, `total` or `meta.total` | backend verification needed |
| `/client/orders` | `POST` | `customerApi.js`, `CheckoutPage.jsx` | order body with `paymentMethod`, `shipping`, `items[{ productId, quantity }]` | created order, FE uses `order.id` | required fields backend verification needed |
| `/client/orders/:id` | `GET` | `customerApi.js` | path id | order detail used by orders screens | backend verification needed |
| `/client/notifications` | `GET` | `customerApi.js` | list query | notification list | backend verification needed |
| `/client/notifications/:id/read` | `PATCH` | `customerApi.js` | empty body | updated/read success | backend verification needed |
| `/client/tickets` | `GET` | `customerApi.js`, `SupportPage.jsx` | list query, often `limit` | ticket list | backend verification needed |
| `/client/tickets` | `POST` | `customerApi.js` | support ticket body | created ticket | backend verification needed |
| `/payment/zalopay/create` | `POST` | `customerApi.js`, `CheckoutPage.jsx` | `{ orderId, amount, description }` | `orderUrl` | backend verification needed |
| `/payment/vnpay/create` | `POST` | `customerApi.js`, `CheckoutPage.jsx` | `{ orderId, amount, description }` | `paymentUrl` | backend verification needed |

## Customer profile / cart endpoints

| Endpoint | Method | FE callers | Request params/body | Response FE expects | Note |
| --- | --- | --- | --- | --- | --- |
| `/profiles` | `GET` | `profileApi.js`, `CheckoutPage.jsx`, `useProfiles.js` | none | array of profiles | FE assumes array |
| `/profiles/:id` | `GET` | `profileApi.js` | path id | profile object | currently little direct usage |
| `/profiles` | `POST` | `profileApi.js` | profile body `{ phone, address, isDefault }` | success/created profile | backend verification needed |
| `/profiles/:id` | `PUT` | `profileApi.js` | same profile body | updated profile | backend verification needed |
| `/profiles/:id` | `DELETE` | `profileApi.js` | none | success | backend verification needed |
| `/profiles/:id/set-default` | `PATCH` | `profileApi.js` | empty body | success | backend verification needed |
| `/cart` | `GET` | `cartApi.js` | none | cart payload | backend verification needed |
| `/cart/items` | `POST` | `cartApi.js` | `{ productId, quantity }` | updated cart/item | backend verification needed |
| `/cart/items` | `PATCH` | `cartApi.js` | `{ productId, quantity }` | updated cart/item | backend verification needed |
| `/cart/items/:productId` | `DELETE` | `cartApi.js` | path productId | success | backend verification needed |
| `/cart` | `DELETE` | `cartApi.js` | none | success | backend verification needed |

## Content management endpoints

| Endpoint | Method | FE callers | Request params/body | Response FE expects | Note |
| --- | --- | --- | --- | --- | --- |
| `/content-management/products` | `GET/POST/PATCH/DELETE` | `contentApi.js` via `ApiResource` | standard list/create/update/delete | product management payloads | exact shape backend verification needed |
| `/content-management/products/:id/restore` | `POST` | `contentApi.js` | none | restored product | backend verification needed |
| `/content-management/products/:productId/variants` | `GET/POST` | `contentApi.js` | variant list/create body | variant data | backend verification needed |
| `/content-management/product-variants/:variantId` | `PUT/DELETE` | `contentApi.js` | variant body | updated variant | backend verification needed |
| `/content-management/categories` | `GET/POST/PATCH/DELETE` | `contentApi.js` | category payload | category data | backend verification needed |
| `/content-management/banners` | `GET/POST/PATCH/DELETE` | `contentApi.js` | banner payload | banner data | backend verification needed |
| `/content-management/videos` | `GET/POST/PATCH/DELETE` | `contentApi.js` | video payload | video data | backend verification needed |
| `/content-management/page-sections` | `GET/POST/PATCH/DELETE` | `contentApi.js` | section payload | section data | backend verification needed |
| `/content-management/page-sections/:sectionKey` | `GET/PUT` | `contentApi.js` | section body | section object | backend verification needed |
| `/content-management/products/:productId/images` | `GET/POST` | `contentApi.js` | image payload | product images | backend verification needed |
| `/content-management/products/images/:imageId` | `PUT/DELETE` | `contentApi.js` | image body | updated image | backend verification needed |
| `/content-management/products/images/:imageId/primary` | `POST` | `contentApi.js` | none | success | backend verification needed |

## Access management endpoints

| Endpoint group | Method(s) | FE callers | Request / expected response |
| --- | --- | --- | --- |
| `/access-management/roles`, `/roles/:id`, `/roles/:id/permissions` | `GET`, `POST`, `PATCH`, `PUT` | `permissionsApi.js`, HR/system admin flows | FE expects roles with `id`, `name`, permission arrays/counts; full shape backend verification needed |
| `/access-management/permissions`, `/permissions/tree` | `GET` | `permissionsApi.js` | permission list/tree; shape backend verification needed |
| `/access-management/users`, `/users/:id`, `/users/:id/role`, `/users/:id/branches` | `GET`, `POST`, `PATCH`, `PUT` | `permissionsApi.js`, `useHrManagement.js` | FE expects user rows with role, branch, status data |
| `/access-management/audit-logs`, `/activity-logs`, `/staff-change-history`, `/login-logs`, `/error-logs` | `GET` | `permissionsApi.js` | FE expects paginated payload `{ items, pagination }` in some screens |
| `/access-management/branches`, `/branches/:id` | `GET`, `POST`, `PATCH` | `permissionsApi.js` | FE expects branch lists/details |

## Workbench / staff / operations endpoints

| Endpoint group | Method(s) | FE callers | Request / expected response |
| --- | --- | --- | --- |
| `/workbench/overview`, `/branches`, `/notifications`, `/notifications/:id/read` | `GET`, `PATCH` | `workbenchApi.js`, `RoleWorkbenchPage.jsx` | dashboard summary, branches, notifications |
| `/workbench/warehouses`, `/inventory`, `/inventory-history` | `GET` | warehouse/operations views | lists for inventory tables; shape backend verification needed |
| `/workbench/transfers`, `/transfers/:id/status` | `GET`, `POST`, `PATCH` | transfer flows | transfer create/status payloads |
| `/workbench/stocktakings`, `/stocktakings/:id/status` | `GET`, `POST`, `PATCH` | stocktaking flows | stocktaking payloads |
| `/workbench/faulty-products`, `/faulty-products/:id/status`, `/faulty-products/escalations` | `GET`, `POST`, `PATCH` | faulty/tech flows | faulty case payloads |
| `/workbench/shifts`, `/shifts/open`, `/shifts/:id`, `/shifts/:id/close`, `/shifts/:id/staffs` | `GET`, `POST`, `PATCH` | shift / POS / supervisor flows | shift entities with branch and staff info |
| `/workbench/pos-orders`, `/pos-orders/:id/status`, `/pos-sales` | `GET`, `POST`, `PATCH` | POS views | order and sale payloads |
| `/workbench/warehouse-pick-requests`, `/warehouse-pick-requests/:type/:id/complete` | `GET`, `PATCH` | warehouse flows | pick request list / completion |
| `/workbench/import-receipts` | `GET`, `POST` | operations/warehouse flows | FE also expects `suppliers` alongside `items` in some responses |
| `/workbench/online-orders`, `/online-orders/:id/status`, `/online-orders/:id/details` | `GET`, `PATCH` | service/supervisor flows | online order data and status history |
| `/workbench/customers` | `GET`, `POST`, `PATCH` | POS/service flows | customer records |
| `/workbench/customer-tickets`, `/customer-tickets/:id/status` | `GET`, `POST`, `PATCH` | service/tech flows | ticket data |
| `/workbench/procurement-requests`, `/procurement-requests/:id/status` | `GET`, `POST`, `PATCH` | operations/supervisor flows | procurement request data |
| `/workbench/bod-summary`, `/branch-reports/send` | `GET`, `POST` | BOD/operations flows | summary/report payloads |

## HR / tech / BOD direct endpoints

| Endpoint | Method | FE callers | Response FE expects |
| --- | --- | --- | --- |
| `/hr/attendance` | `GET` | `hrApi.js` | attendance rows |
| `/hr/payroll` | `GET` | `hrApi.js` | payroll rows |
| `/hr/candidates` | `GET`, `POST` | `hrApi.js` | candidate rows / created candidate |
| `/tech/appointments` | `GET` | `techApi.js` | appointment rows |
| `/tech/diagnostics` | `GET`, `POST` | `techApi.js` | diagnostic list or save result; FE may accept `{ diagnostic, faultyProduct }` |
| `/tech/escalations` | `POST` | `techApi.js` | FE expects `notifiedCount` optionally |
| `/tech/parts` | `GET` | `techApi.js` | parts list |
| `/bod/partners`, `/campaigns`, `/leads`, `/contracts`, `/performance` | `GET` | `bodApi.js` | BOD summary tables |

## External APIs

| Endpoint | Method | FE callers | Note |
| --- | --- | --- | --- |
| `https://provinces.open-api.vn/api/v2/p/` | `GET` | `ProfilePage.jsx` | external province list |
| `https://provinces.open-api.vn/api/v2/w/?province=:code` | `GET` | `ProfilePage.jsx` | external ward list |
| `https://maps.googleapis.com/maps/api/js?...libraries=places` | script load | `ProfilePage.jsx` | Google Places autocomplete |

## Legacy / stale API usage to verify
- `src/services/product.service.js` calls `/products`, `/products/featured`, `/products/slug/:slug`.
- Current canonical customer product APIs live under `/client/products`.
- Cần xác nhận liệu `src/services/product.service.js` và `src/hooks/useProducts.js` còn được dùng thật hay là legacy path cần dọn.
