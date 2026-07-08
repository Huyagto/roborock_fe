# FE RBAC Usage Map

## Core RBAC mechanism
- Permission primitive:
  - `src/shared/lib/access.js`
  - `hasPermission`
  - `hasAnyPermission`
  - `hasAllPermissions`
  - `canAccessPath`
- Hook wrapper:
  - `src/features/permissions/hooks/usePermissions.js`
- Route access config:
  - `src/shared/config/routeAccess.js`
- Module/menu access config:
  - `src/shared/config/moduleRegistry.js`
  - `src/shared/config/navigation.js`
  - `src/shared/config/contentNavigation.js`

## Where FE checks access

### Route-level access
- `src/components/login/AuthGuard.jsx`
  - Redirect unauthenticated user to `/login`
  - Redirect authenticated user to proper admin/staff namespace
  - Block access to `/admin/*` and `/staff/*` if `canAccessPath(user, pathname)` fails

### Dashboard landing path
- `src/shared/config/roleDashboard.js`
- `src/components/dashboard/roleAccess.js`
- `src/app/(admin)/admin/page.js`
- `src/app/(staff)/staff/page.js`

### Module visibility
- `src/features/workbench/hooks/useWorkbenchCapabilities.js`
  - Chooses module registry by role scope
- `src/features/workbench/layout/AdminWorkbenchShell.jsx`
  - Filters visible items with `hasAnyPermission`
- `src/features/workbench/views/RoleWorkbenchPage.jsx`
  - Filters available sections with `hasAnyPermission(user, module.permissions)`

### Content manager navigation
- `src/shared/config/contentNavigation.js`
- `src/shared/config/navigation.js`
- `src/features/workbench/sections/content/contentSectionShared.jsx`

## Sidebar / menu rendering depends on
- Permission arrays in `moduleRegistry.js`
- Permission / permissions fields in `contentNavigation.js` and `navigation.js`
- `hasAnyPermission` and `getNavigationForUser`
- Current role scope inferred from role string in `useWorkbenchCapabilities`

## Hard-coded role usage

### Direct role-to-path mapping
- `src/shared/config/roleDashboard.js`
- `src/components/dashboard/roleAccess.js`

### Role-name sets / branch-role sets
- `src/features/workbench/utils/workbenchShared.js`
  - `STAFF_BRANCH_ROLES`
  - `MANAGEABLE_STAFF_ROLE_NAMES`
- `src/features/permissions/views/AccessManagementPage/AccessManagementPage.jsx`
  - `STAFF_ROLE_NAMES`
- `src/app/(admin)/admin/system-admin/page.js`
  - hard-coded branch-manageable role list
- `src/features/workbench/views/RoleWorkbenchPage.jsx`
  - hard-coded escalation target default `STORE_SUPERVISOR`
  - hard-coded role filters for scoped users
- `src/features/workbench/sections/tech/TechWorkbenchSection.jsx`
  - hard-coded escalation target options

## Places that are permission-based already
- Route gating in `shared/lib/access.js`
- Module visibility in `moduleRegistry.js`
- Admin/product-manager menu items in `contentNavigation.js`
- Navigation list building in `navigation.js`

## Places that should move further toward permission-based rendering
- Role-to-dashboard mapping in `roleDashboard.js`
  - still tightly coupled to fixed role names
- `roleAccess.js`
  - legacy namespace mapping by role string
- Staff-manageable role filtering in `workbenchShared.js` / `useUserManagement.js`
  - should ideally derive from permission or backend-provided capability metadata
- Tech escalation target select in `TechWorkbenchSection.jsx`
  - currently role enum hard-coded in FE
- Access management screens that classify “staff roles” using fixed role-name sets

## Risks
- Nếu backend đổi role name nhưng giữ permission cũ, FE có thể vẫn lỗi redirect hoặc menu scope.
- Nếu một user có custom permission set nhưng role name không nằm trong hard-coded map, dashboard landing path có thể sai.
- Một số admin/staff rendering vẫn mix role-based và permission-based logic, dễ tạo lệch behavior.

## Recommended direction
- Giữ permission là nguồn sự thật cho visibility/rendering.
- Chỉ dùng role cho UX grouping hoặc default landing page khi thật cần.
- Nếu backend có capability/profile endpoint riêng cho FE shell, nên cân nhắc dùng capability-based navigation.
- Backend verification needed cho mọi thay đổi contract RBAC.
