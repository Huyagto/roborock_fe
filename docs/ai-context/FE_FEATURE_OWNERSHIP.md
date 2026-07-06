# FE Feature Ownership

## Scope note
- Tài liệu này map feature -> folder -> route -> FE dependencies.
- Không suy luận owner con người nếu repo không cung cấp nguồn sự thật ổn định.
- `README.md` có phân chia màn hình lịch sử, nhưng cần team xác nhận lại trước khi dùng làm ownership chính thức.

## Customer features

| Feature | Folder chính | Routes | Components / Views | Hooks / Services |
| --- | --- | --- | --- | --- |
| Auth | `src/components/login` | `/login`, `/register`, `/forgot-password`, `/reset-password` | `LoginPage.jsx`, `ForgotPasswordPage.jsx`, `AuthGuard.jsx`, `AuthContext.jsx` | `apiRequest`, `roleAccess`, `routeAccess` |
| Home | `src/features/customer/home` | `/` | `HomeSection`, `KhamPhaSection`, `FeatureSection`, `ShopTheLookSection`, `RoborockAppSection`, `CTASection`, `KetNoiSection` | `customerServerData`, `useProducts` |
| Product catalog | `src/features/customer/products` | `/products`, `/products/[slug]` | `ProductCatalogSection`, `BrandSlideshow`, `RobotHutBuiSection`, `ReadMoreSection` | `customerApi`, `customerData`, `customerServerData` |
| Product detail | `src/features/customer/products/ProductDetail` | `/products/[slug]/[product]` | `ProductDetailPage` | `customerApi`, mapper layer |
| Cart | `src/features/customer/cart` | `/cart` | `CartPage`, cart components, toast provider | `useCart`, `cartApi` |
| Checkout | `src/features/customer/checkout` | `/checkout` | `CheckoutPage`, shipping/payment/order summary components | `useCart`, `customerApi`, `profileApi` |
| Orders | `src/features/customer/orders` | `/orders`, `/orders/[id]` | `OrdersPage`, `OrderDetailPage`, order components | `customerApi` |
| Profile / address | `src/features/customer/profile` | `/profile` | `ProfilePage` | `useProfiles`, `profileApi` |
| Support center | `src/features/customer/support` | `/support`, `/support/new` | `SupportPage`, `SupportRequestPage` | `customerApi` |
| Store / branch discovery | `src/features/customer/store`, `src/features/customer/select-branch` | `/store`, `/select-branch` | `StoreIntroSection`, `StoreLocatorSection`, `StoreSupportSection`, `ShowroomGallerySection`, `SelectBranchPage` | `customerApi`, `storeBranchViewModel` |
| Introduce / brand content | `src/features/customer/introduce` | `/introduce` | `IntroducePageView` and section components | `useSection`-style content loading via customer API layer |
| Notifications | `src/app/(customer)/notifications` | `/notifications` | `NotificationsPageClient` | `customerApi` |
| Payment status pages | `src/features/customer/payment-success`, `payment-pending`, `payment-error` | `/payment-success`, `/payment-pending`, `/payment-error` | status page components | query string + order API context |

## Staff / admin features

| Feature | Folder chính | Routes | Components / Views | Hooks / Services |
| --- | --- | --- | --- | --- |
| Unified workbench shell | `src/features/workbench/views`, `layout` | `/admin/*`, `/staff/*` | `RoleWorkbenchPage`, `WorkbenchSectionRenderer`, `AdminWorkbenchShell` | `useWorkbenchCapabilities`, `usePermissions` |
| Product manager / content management | `src/features/workbench/sections/content` | `/admin/product-manager`, `?section=*` | `ContentSection`, `ContentProductsSection`, `ContentHiddenProductsSection`, `ContentCategoriesSection`, `ContentMediaSection`, `ContentPageSectionsSection` | `contentApi` |
| System admin / access management | `src/features/permissions`, `src/features/workbench/sections/admin` | `/admin/system-admin` | `AccessManagementPage`, `BackofficeUsersSection` | `permissionsApi`, `usePermissions` |
| HR management | `src/features/workbench/sections/hr` | `/admin/hr` | `HrEmployeesSection`, `HrStaffHistorySection`, `HrAttendanceSection`, `HrRecruitmentSection` | `useHrManagement`, `hrApi`, `permissionsApi` |
| Operations manager | `src/features/workbench/sections/operations` | `/admin/operations` | overview/inventory/transfer/procurement/faulty/approvals sections | `workbenchApi`, approvals + selectors |
| Store supervisor | `src/features/workbench/sections/supervisor` | `/admin/supervisor` | `SupervisorOverviewSection` plus shared sections inside renderer | `workbenchApi`, selectors |
| BOD dashboard | `src/features/workbench/sections/bod` | `/admin/bod` | `BodOverviewSection`, `BodOperationsSection` | `bodApi`, `workbenchApi` |
| POS staff | `src/features/workbench/sections/pos` | `/staff/pos-staff` | `PosOverviewSection`, `PosOrdersSection`, `PosCheckoutSection` | `usePosWorkbench`, `workbenchApi` |
| Customer service staff | `src/features/workbench/sections/service` | `/staff/service-staff` | `OnlineOrdersSection`, `CustomerWorkbenchSection`, `AfterSalesSection`, `NotificationsSection` | `workbenchApi` |
| Technical staff | `src/features/workbench/sections/tech` | `/staff/tech-staff` | `TechWorkbenchSection` | `techApi`, `workbenchApi` |
| Warehouse staff | `src/features/workbench/sections/inventory` | `/staff/warehouse-staff` | `InventorySection`, `TransfersSection`, `StocktakingSection`, `ShiftsSection`, `FaultyRepairsSection` | `workbenchApi` |

## Cross-cutting folders
- `src/shared/api`: shared HTTP and endpoint registry.
- `src/shared/config`: route access, navigation, module registry, dashboard path rules.
- `src/shared/lib`: access helpers.
- `src/features/realtime`: realtime auth events / permission refresh.

## Ownership gaps
- Human owner per feature: backend verification needed / team verification needed.
- Contract owner per API domain: backend verification needed.
- Canonical owner of legacy `src/services` + `src/hooks`: team verification needed.
