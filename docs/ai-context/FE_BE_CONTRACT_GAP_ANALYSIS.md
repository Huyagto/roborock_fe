# FE-BE Contract Gap Analysis

## Scope
- Compared:
  - `docs/ai-context/BACKEND_REQUIREMENTS_FROM_FE.md`
  - `docs/ai-context/BE_API_CONTRACT_MAP.md`
  - selected backend implementation files for high-risk endpoints
- This analysis is backend-repo only.
- If FE expectation is underspecified from the provided file, marked as `backend verification needed`.

## Summary
- Many FE-required endpoints do exist in BE.
- The biggest gaps are:
  - method/path mismatches in `content-management`
  - missing query/filter support in `client/orders` and `client/tickets`
  - auth mismatch on payment create endpoints
  - response envelope inconsistency in `tech/*`
  - a few FE expectations are intentionally tolerant because canonical BE shape is not yet fixed

## Status legend
- `Match`: FE requirement aligns with current BE contract.
- `Partial`: endpoint exists but params/body/response/auth differ or are underspecified.
- `Gap`: endpoint or required method/path is missing from current BE contract.

## High-priority findings

### 1. Payment create endpoints auth mismatch
- FE needs:
  - `POST /payment/zalopay/create`
  - `POST /payment/vnpay/create`
- BE has:
  - both endpoints exist
  - both are public, no `authMiddleware`
- Current BE response:
  - ZaloPay returns `data.orderUrl`
  - VNPay returns provider result in success envelope, likely `data.paymentUrl` or similar, `backend verification needed` for exact field naming in FE file
- Risk:
  - FE checkout may assume authenticated payment initiation, but BE currently does not enforce it.
- Status: `Partial`

### 2. `client/orders` list filters do not match FE expectation
- FE expects query like:
  - `limit`, `page`, `status`, `search`, `dateFrom`, `dateTo`
- BE currently supports:
  - `page`, `limit`, `status`
- Missing in BE:
  - `search`
  - `dateFrom`
  - `dateTo`
- Current BE response:
  - `{ success: true, data: { items, total } }`
- FE can tolerate multiple list shapes, but filter support is still incomplete.
- Status: `Partial`

### 3. `client/tickets` list query mismatch
- FE expects list query, often `limit`
- BE supports:
  - `limit` only
- If FE later sends status/search/date filters, current BE will ignore them.
- Status: `Partial`

### 4. Content-management methods and paths differ from FE expectation
- FE expects:
  - `POST /content-management/products/:id/restore`
  - `PUT /content-management/product-variants/:variantId`
  - `GET/POST/PATCH/DELETE /content-management/page-sections`
  - `GET/PUT /content-management/page-sections/:sectionKey`
  - `PUT /content-management/products/images/:imageId`
  - `POST /content-management/products/images/:imageId/primary`
- BE currently has:
  - `PATCH /content-management/products/:id/restore`
  - `PATCH /content-management/product-variants/:variantId`
  - only `GET /page-sections`, `GET /page-sections/:key`, `PATCH /page-sections/:key`
  - `PATCH /product-images/:imageId`
  - `PATCH /product-images/:imageId/set-primary`
- This is the clearest contract gap in the whole comparison.
- Status: `Gap`

### 5. `tech/*` response envelope differs from repo-wide success envelope
- FE requirement phrases suggest standard API consumption.
- BE actual implementation:
  - `tech` controller uses direct `res.json(...)`
  - not `success(res, ..., data)`
- Same pattern appears in:
  - `/tech/appointments`
  - `/tech/diagnostics`
  - `/tech/escalations`
  - `/tech/parts`
  - evidence endpoints
- FE may handle raw arrays/objects there, but this differs from most other BE modules.
- Status: `Partial`

## Endpoint-by-endpoint analysis

## Auth

| Endpoint | FE needs | BE current | Status | Notes |
|---|---|---|---|---|
| `/auth/login` POST | credentials, expects `data.accessToken`, `data.refreshToken`, `data.user` | exists, returns exactly that shape in success envelope | Match | canonical shape looks stable |
| `/auth/google` POST | Google payload, expects tokens + user | exists, body is `{ token }`, returns tokens + user | Partial | FE file says payload not finalized; BE is already fixed to `{ token }` |
| `/auth/register` POST | register body, maybe session/user | exists, returns created user only | Partial | no session/tokens returned |
| `/auth/forgot-password` POST | `{ email }` | exists | Match | success message only |
| `/auth/reset-password` POST | reset token + password body | exists, requires `{ email, code, newPassword }` | Partial | FE wording says “reset token”, but BE requires email + 6-digit code |
| `/auth/me` GET | FE tolerates multiple user shapes | exists, returns direct user object in `data` | Match | canonical BE shape is `data.{id,fullName,email,role,permissions}` |
| `/auth/logout` POST | no special body | exists, body optional | Match | supports cookie or body refresh token |
| `/auth/refresh` POST | optional `{ refreshToken }`, expects tokens and optional user | exists, returns `accessToken`, `refreshToken`, `user` | Match | BE always rotates refresh token |
| `/auth/events` GET SSE | bearer token, expects permission/role/session events | exists as SSE | Partial | event schema/reconnect contract not documented in provided BE contract map |

## Customer public / commerce

| Endpoint | FE needs | BE current | Status | Notes |
|---|---|---|---|---|
| `/client/products` GET | filters, array or `{ items }` | exists, returns `data.{items,pagination}` | Match | FE tolerance covers BE shape |
| `/client/products/:slug` GET | detail fields for mappers | exists | Match | exact field mapping may still need FE-side verification |
| `/client/categories` GET | filters/list | exists, returns `data.{items,pagination}` | Match | |
| `/client/banners` GET | filter query | exists | Match | response is `data` list |
| `/client/videos` GET | `sectionKey`, `limit`, filters | exists with `pageKey,sectionKey` | Partial | FE mentions `limit`; BE contract does not |
| `/client/page-sections` GET | `pageKey`, filters | exists | Match | response is section list in `data` |
| `/client/page-sections/:sectionKey` GET | one section, SSR treats 404 as `null` | exists | Partial | BE returns 404 error, not `null`; FE behavior must translate this |
| `/client/branches` GET | may send `items,address,latitude,longitude` | exists and actually supports those query params | Match | good alignment |
| `/client/orders` GET | `limit,page,status,search,dateFrom,dateTo` | exists, supports only `limit,page,status` | Partial | missing `search,dateFrom,dateTo` |
| `/client/orders` POST | `{ paymentMethod, shipping, items[] }`, FE needs created `order.id` | exists, currently requires `paymentMethod = COD` only | Partial | returns created order with `id`; other payment methods unsupported |
| `/client/orders/:id` GET | order detail | exists | Match | |
| `/client/notifications` GET | list query | exists | Partial | BE supports `limit` and optional `unreadOnly`; FE file is vague |
| `/client/notifications/:id/read` PATCH | empty body | exists | Match | |
| `/client/tickets` GET | list query, often `limit` | exists, supports `limit` | Match | broader filters not supported |
| `/client/tickets` POST | support ticket body | exists | Match | |
| `/payment/zalopay/create` POST | `{ orderId, amount, description }`, expects `orderUrl` | exists, returns `data.orderUrl` | Match | auth still mismatched |
| `/payment/vnpay/create` POST | `{ orderId, amount, description }`, expects `paymentUrl` | exists | Partial | response field likely OK but exact key not confirmed from provided contract doc |

## Profile / cart

| Endpoint | FE needs | BE current | Status | Notes |
|---|---|---|---|---|
| `/profiles` GET | array of profiles | exists | Match | success envelope wraps data array |
| `/profiles/:id` GET | profile object | exists | Match | |
| `/profiles` POST | `{ phone,address,isDefault }` | exists | Match | |
| `/profiles/:id` PUT | `{ phone,address,isDefault }` | exists | Match | |
| `/profiles/:id` DELETE | success | exists | Match | |
| `/profiles/:id/set-default` PATCH | empty body | exists | Match | |
| `/cart` GET | cart payload | exists | Match | |
| `/cart/items` POST | `{ productId, quantity }` | exists | Match | |
| `/cart/items` PATCH | `{ productId, quantity }` | exists | Match | |
| `/cart/items/:productId` DELETE | product id path | exists | Match | |
| `/cart` DELETE | success | exists | Match | |

## Content management

| FE endpoint expectation | BE current | Status | Gap type |
|---|---|---|---|
| `/content-management/products` GET/POST/PATCH/DELETE | exists as GET, POST, PATCH `/:id`, DELETE `/:id` | Match | FE shorthand only |
| `/content-management/products/:id/restore` POST | BE is `PATCH` | Gap | method mismatch |
| `/content-management/products/:productId/variants` GET/POST | exists | Match | |
| `/content-management/product-variants/:variantId` PUT/DELETE | BE is `PATCH`/`DELETE` | Gap | method mismatch |
| `/content-management/categories` GET/POST/PATCH/DELETE | exists | Match | |
| `/content-management/banners` GET/POST/PATCH/DELETE | exists | Match | |
| `/content-management/videos` GET/POST/PATCH/DELETE | exists | Match | |
| `/content-management/page-sections` GET/POST/PATCH/DELETE | BE only has GET list and PATCH by key | Gap | missing methods/endpoints |
| `/content-management/page-sections/:sectionKey` GET/PUT | BE has GET and PATCH | Gap | method mismatch |
| `/content-management/products/:productId/images` GET/POST | exists | Match | |
| `/content-management/products/images/:imageId` PUT/DELETE | BE path is `/product-images/:imageId` and method is `PATCH`/`DELETE` | Gap | path + method mismatch |
| `/content-management/products/images/:imageId/primary` POST | BE path is `/product-images/:imageId/set-primary` and method is `PATCH` | Gap | path + method mismatch |

## Access management

| Endpoint group | FE needs | BE current | Status | Notes |
|---|---|---|---|---|
| roles + permissions assignment | CRUD + assign | exists | Match | response shape details still `backend verification needed` |
| permissions + tree | list/tree | exists | Match | |
| users + role + branches | list/create/update/role/branch assign | exists | Match | |
| audit/activity/staff-change/login/error logs | paginated list | exists | Partial | FE expects `{ items, pagination }`; BE shape not fully confirmed in contract map |
| branches | list/create/update | exists | Match | no dedicated `GET /branches/:id` route in contract map |

## Workbench / operations / staff

| Endpoint group | FE needs | BE current | Status | Notes |
|---|---|---|---|---|
| overview/branches/notifications | exists | exists | Match | |
| warehouses/inventory/inventory-history | exists | exists | Match | |
| transfers + status | exists | exists | Match | |
| stocktakings + status | exists | exists | Match | |
| faulty-products + status + escalations | exists | exists | Match | |
| shifts/open/update/close/staffs | exists | exists | Match | |
| pos-orders/status/pos-sales | exists | exists | Match | |
| warehouse-pick-requests | exists | exists | Match | |
| import-receipts | exists | exists | Partial | FE may expect both `items` and `suppliers`; BE contract does not confirm combined response |
| online-orders/status/details | exists | exists | Match | |
| customers | FE says GET/POST/PATCH shorthand | BE has `GET /customers`, `POST /customers`, `PATCH /customers/:id` | Match | FE shorthand likely acceptable |
| customer-tickets/status | exists | exists | Match | |
| procurement-requests/status | exists | exists | Match | |
| bod-summary/branch-reports/send | exists | exists | Match | |

## HR / Tech / BOD

| Endpoint | FE needs | BE current | Status | Notes |
|---|---|---|---|---|
| `/hr/attendance` GET | list query | exists | Match | |
| `/hr/payroll` GET | list query | exists | Match | |
| `/hr/candidates` GET/POST | exists | exists | Match | |
| `/tech/appointments` GET | list query | exists | Partial | response is raw array, not standard success envelope |
| `/tech/diagnostics` GET/POST | list/save payload | exists | Match | POST returns `{ diagnostic, faultyProduct }`, GET returns raw array |
| `/tech/escalations` POST | escalation payload, optional `notifiedCount` | exists | Match | raw JSON response |
| `/tech/parts` GET | list query | exists | Partial | raw array response |
| `/bod/partners,/campaigns,/leads,/contracts,/performance` GET | list query | exists | Match | exact list filter support `backend verification needed` |

## Response-shape mismatches

### Clear mismatches
- `tech/*` uses raw JSON responses instead of repo-wide `{ success, message, data }`
- `client/orders` GET returns `{ items, total }`, while FE also tolerates `meta.total`; FE adapter should keep current tolerance

### Canonical shapes that FE should lock to
- `/auth/login`, `/auth/google`, `/auth/refresh`
  - `data.accessToken`
  - `data.refreshToken`
  - `data.user`
- `/auth/me`
  - canonical BE shape is direct user DTO in `data`, not `data.user`
- `/payment/zalopay/create`
  - canonical BE field is `data.orderUrl`
- `/tech/diagnostics` POST
  - canonical BE shape is raw object:
  - `{ diagnostic, faultyProduct }`

## Auth / permission mismatches

### Clear mismatch
- `/payment/zalopay/create` and `/payment/vnpay/create`
  - FE checkout flow likely assumes authenticated user/order context
  - BE currently allows anonymous creation

### Potential FE permission naming risk
- `access-management/*` and `workbench/*` heavily depend on exact permission keys
- Any FE hardcoded permission names must match backend seed catalog exactly
- Canonical permission verification still belongs to backend

## Missing backend support

### Missing or mismatched methods/paths
- `POST /content-management/products/:id/restore`
- `PUT /content-management/product-variants/:variantId`
- `GET/POST/PATCH/DELETE /content-management/page-sections` as a full CRUD surface
- `GET/PUT /content-management/page-sections/:sectionKey`
- `PUT /content-management/products/images/:imageId`
- `POST /content-management/products/images/:imageId/primary`

### Missing filters
- `GET /client/orders`
  - `search`
  - `dateFrom`
  - `dateTo`

## Recommended small tasks

## BE tasks

### 1. Protect payment create endpoints
- Add auth to:
  - `POST /api/payment/zalopay/create`
  - `POST /api/payment/vnpay/create`
- Verify order ownership or permitted staff scope before creating provider session.

### 2. Add missing `client/orders` filters
- Support optional query params:
  - `search`
  - `dateFrom`
  - `dateTo`
- Keep response shape unchanged.

### 3. Decide and document content-management canonical contract
- Either:
  - add compatibility aliases for FE-expected methods/paths
- Or:
  - keep current BE contract and require FE to align
- This is the biggest cross-repo contract decision in this analysis.

### 4. Normalize `tech/*` response envelope
- Optional but valuable:
  - move `tech` endpoints to standard `{ success, message, data }`
- Only do this if FE confirms raw-shape compatibility is not already depended on.

### 5. Document SSE event schema for `/auth/events`
- Define event types and payload shape.
- Define reconnect behavior and token expiry handling.

## FE tasks

### 1. Lock FE to canonical `/auth/me` shape
- Prefer reading from `response.data` as the user DTO.
- Stop relying on multiple fallback envelope shapes once confirmed.

### 2. Align content-management client with real BE methods/paths
- If BE is not changed, FE should update:
  - restore from `POST` to `PATCH`
  - variant update from `PUT` to `PATCH`
  - product-image endpoints to `/product-images/...`
  - set-primary from `POST` to `PATCH /product-images/:imageId/set-primary`
  - page-section editing to existing GET/PATCH-by-key model

### 3. Keep tolerant parsing for `client/orders` and `tech/diagnostics` until contract is finalized
- `client/orders`: tolerate `{ items, total }`
- `tech/diagnostics` POST: tolerate `{ diagnostic, faultyProduct }`

## Recommended execution order
1. Fix payment auth mismatch.
2. Decide whether FE or BE owns the content-management contract realignment.
3. Add `client/orders` missing filters.
4. Freeze canonical `/auth/me`, `/auth/refresh`, `/auth/events` contract.
5. Revisit `tech/*` envelope consistency.

## Final assessment
- Checkout/payment and content-management are the main mismatch zones.
- Auth core is mostly aligned, with `/auth/register`, `/auth/reset-password`, and SSE still needing contract tightening.
- Customer cart/profile flows look aligned.
- Workbench coverage is strong, but a few list-response details still need `backend verification needed`.
