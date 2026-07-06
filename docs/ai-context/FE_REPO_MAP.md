# FE Repo Map

## Scope
- Repo này là frontend-only Next.js app (`next@16`, `react@19`).
- Không có backend source trong repo.
- Các kết luận dưới đây chỉ dựa trên code FE hiện có.

## Top-level structure
- `src/app`: App Router entrypoints, route groups `(customer)`, `(staff)`, `(admin)`.
- `src/features`: feature-based modules cho customer, workbench, permissions, realtime.
- `src/shared`: shared API client, endpoint registry, access config, navigation config.
- `src/components`: shared UI/login/loading components cũ hơn, dùng xuyên feature.
- `src/hooks`: hook dùng chung cũ hơn; hiện thấy `useProducts`.
- `src/services`: service layer cũ hơn; hiện thấy `product.service.js`.
- `scripts`: repo utility scripts.

## App surfaces

### Customer app
- Route group: `src/app/(customer)`
- Layout: `src/app/(customer)/layout.js`
- Auth provider: `AuthProvider` + `GoogleAuthProvider`
- Main routes:
  - `/`
  - `/products`
  - `/products/[slug]`
  - `/products/[slug]/[product]`
  - `/cart`
  - `/checkout`
  - `/orders`
  - `/orders/[id]`
  - `/profile`
  - `/support`
  - `/support/new`
  - `/notifications`
  - `/store`
  - `/introduce`
  - `/select-branch`
  - `/payment-success`
  - `/payment-pending`
  - `/payment-error`
  - `/login`
  - `/register`
  - `/forgot-password`
  - `/reset-password`

### Staff app
- Route group: `src/app/(staff)`
- Layout: `src/app/(staff)/layout.js`
- Guard: `AuthGuard`
- Main routes:
  - `/staff`
  - `/staff/pos-staff`
  - `/staff/service-staff`
  - `/staff/tech-staff`
  - `/staff/warehouse-staff`

### Admin app
- Route group: `src/app/(admin)`
- Layout: `src/app/(admin)/layout.js`
- Guard: `AuthGuard`
- Main routes:
  - `/admin`
  - `/admin/system-admin`
  - `/admin/product-manager`
  - `/admin/hr`
  - `/admin/operations`
  - `/admin/supervisor`
  - `/admin/bod`

## Feature folders

### Customer-facing
- `src/features/customer/home`
- `src/features/customer/products`
- `src/features/customer/cart`
- `src/features/customer/checkout`
- `src/features/customer/orders`
- `src/features/customer/profile`
- `src/features/customer/support`
- `src/features/customer/store`
- `src/features/customer/introduce`
- `src/features/customer/layout`
- `src/features/customer/api`
- `src/features/customer/payment-success`
- `src/features/customer/payment-pending`
- `src/features/customer/payment-error`
- `src/features/customer/select-branch`

### Backoffice / workbench
- `src/features/workbench`
  - `api`
  - `hooks`
  - `layout`
  - `sections/admin`
  - `sections/bod`
  - `sections/content`
  - `sections/hr`
  - `sections/inventory`
  - `sections/operations`
  - `sections/pos`
  - `sections/service`
  - `sections/supervisor`
  - `sections/tech`
  - `view-models`
  - `views`
  - `utils`
  - `domain`

### Access / auth / realtime
- `src/features/permissions`
- `src/features/realtime`
- `src/components/login`

## Shared layers

### Shared API
- `src/shared/api/client.js`: base request helper, token attach, refresh token flow, GET cache/dedupe.
- `src/shared/api/resource.js`: thin REST helper.
- `src/shared/api/endpoints.js`: endpoint registry used across FE.
- `src/shared/api/errors.js`: API error normalization.

### Shared config / RBAC
- `src/shared/config/routeAccess.js`
- `src/shared/config/moduleRegistry.js`
- `src/shared/config/navigation.js`
- `src/shared/config/contentNavigation.js`
- `src/shared/config/roleDashboard.js`
- `src/shared/lib/access.js`

### Shared UI / layout
- `src/components/login`
- `src/components/loading`
- `src/features/customer/layout`
- `src/features/workbench/layout`

## Observed architectural patterns
- Customer public pages often fetch initial server data in App Router page files via `src/features/customer/api/customerServerData.js`.
- Client-side customer mutations and lists usually go through `src/features/customer/api/customerApi.js`.
- Admin/staff surfaces converge into one large workbench container: `src/features/workbench/views/RoleWorkbenchPage.jsx`.
- RBAC is frontend-driven by permission strings and role-to-route mappings in shared config.
- There is an older generic layer in `src/services` and `src/hooks` coexisting with newer feature-local API hooks.
