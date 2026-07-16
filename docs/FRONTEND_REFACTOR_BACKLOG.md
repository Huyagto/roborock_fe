# Frontend refactor backlog

Tài liệu này ghi lại phạm vi refactor frontend đã hoàn thành. Mục tiêu là làm rõ quyền sở hữu module, giảm trùng lặp, tách controller/view và giữ nguyên hợp đồng backend.

## Trạng thái tổng thể

- [x] Hoàn thành cấu trúc feature-first và quy tắc phụ thuộc.
- [x] Hoàn thành tách các API, model, hook và view quá tải đã phát hiện trong đợt audit.
- [x] Hoàn thành thay thế các primitive và helper trùng lặp.
- [x] Hoàn thành kiểm tra kiến trúc tự động, chất lượng text, lint và production build.
- [x] Hoàn thành smoke test các luồng public quan trọng bằng trình duyệt thật.

## 1. Nền dùng chung

- [x] **FE-01 — Formatter tiền, số và thời gian**
  - Formatter tổng quát nằm tại `src/shared/lib/formatters.js`.
  - Quy tắc trình bày riêng của catalog/workbench nằm trong model của feature sở hữu.

- [x] **FE-02 — Product presentation**
  - Mega menu, catalog và product detail dùng chung model trình bày sản phẩm.

- [x] **FE-03 — Response normalization**
  - Chuẩn hóa list/payload chung nằm trong `src/shared/api/response.js`.
  - API customer và workbench không còn tự định nghĩa wrapper tương đương.

- [x] **FE-04 — Địa giới hành chính**
  - Profile và checkout dùng chung hook tải tỉnh/phường, trạng thái loading/error và reset phụ thuộc.

- [x] **FE-05 — UI primitives**
  - Modal dùng chung quản lý Escape, backdrop, scroll lock, focus return và ARIA.
  - Bảng quản trị dùng chung nằm tại `src/shared/ui/admin/AdminDataTable.jsx`.
  - Điều hướng tab dùng chung nằm tại `src/shared/ui/navigation/SectionTabs.jsx`.

## 2. Ranh giới module và thư mục

- [x] **FE-06 — Chuẩn hóa cấu trúc customer**
  - Tên thư mục dùng `kebab-case`.
  - Layout được chia thành `shell`, `navbar`, `footer`, `mega-menu`.
  - API customer được chia theo product, content, order, checkout, store và support.
  - Schema contact, search, support và assistant nằm trong domain sở hữu.

- [x] **FE-07 — Chuẩn hóa cấu trúc workbench**
  - Xóa `workbenchApi.js`, `workbenchShared.js`, `view-models`, `utils` và các compatibility layer cũ.
  - API được chia theo inventory, operations, POS, procurement, service và workflow.
  - Hook/model/data được colocate trong từng section nghiệp vụ.
  - System admin không còn import nội bộ của workbench.

- [x] **FE-08 — Quyền sở hữu stylesheet**
  - CSS bề mặt workbench nằm tại `features/workbench/shell/WorkbenchSurface.module.css`.
  - System admin có stylesheet riêng.
  - `shared` chỉ giữ CSS của primitive thực sự dùng xuyên feature.

- [x] **FE-09 — Luật kiến trúc tự động**
  - `npm run check:architecture` phát hiện thư mục rỗng, PascalCase directory, barrel thừa, dependency ngược, pure model import UI và đường dẫn legacy.
  - `npm run clean:empty-dirs` dọn thư mục rỗng an toàn trong workspace.

## 3. Component và hook quá tải

- [x] **FE-10 — Customer layout và storefront**
  - Navbar tách desktop/mobile/account/state.
  - Product detail tách gallery, purchase, specification, story và related products.
  - Product catalog tách controller hook khỏi view; sửa lifecycle timeout.
  - Checkout và login tách controller, form/view và redirect model.
  - AI assistant dùng controller/reducer và các component conversation/composer riêng.

- [x] **FE-11 — Content CMS**
  - Model thuần và config tách khỏi React UI.
  - Product CMS tách `useContentProducts` khỏi table/editor view.
  - Component field, media và variant có quyền sở hữu riêng.

- [x] **FE-12 — Inventory và technical**
  - Luồng trả nhà cung cấp tách thành `SupplierReturnWorkspace`.
  - Warehouse actions tách theo chuyển kho, kiểm kê, hàng lỗi và lấy hàng.
  - Technical handover tách khỏi diagnostic/read-only views.

- [x] **FE-13 — POS, service và access management**
  - POS checkout tách catalog/cart panels và hook nghiệp vụ.
  - After-sales tách intake, order selector, complaint và warranty views.
  - Online order supervisor view tách khỏi controller chính.
  - Access management và system admin tách resource loading, branch action và user action.

## 4. Workbench orchestration

- [x] **FE-14 — Role workbench controller**
  - Root controller chỉ compose capability, navigation và controller theo domain.
  - Initial load được chia thành task registrar theo section.
  - Selector và form options nằm trong domain tiêu thụ.

- [x] **FE-15 — Renderer contract**
  - Contract phẳng hàng trăm field được thay bằng `sources` theo domain và `overrides` nhỏ.
  - Renderer chỉ nhận contract của domain cần thiết.
  - Alias trùng và import qua lớp tương thích cũ đã được loại bỏ.

## 5. Sửa lỗi phát hiện trong quá trình refactor

- [x] Carousel sản phẩm hỗ trợ kéo chuột/touch và pagination phản ánh slide hiện tại.
- [x] Product catalog không render section “Xem thêm” rỗng khi CMS trả object trống.
- [x] Filter drawer có tên truy cập cho nút đóng và toggle tồn kho.
- [x] Thêm sản phẩm cập nhật badge giỏ hàng và hiển thị thông báo.
- [x] Checkout chưa đăng nhập chuyển đúng tới `/login?redirect=%2Fcheckout`.
- [x] Login hai bước đưa focus vào trường mật khẩu sau khi nhập email.

## 6. Cổng chất lượng cuối

- [x] `npm run clean:empty-dirs`
- [x] `npm run check:architecture`
- [x] `npm run check:text`
- [x] `npm run lint`
- [x] `npm run build`
- [x] Browser smoke test `/products`: tải 67 sản phẩm, mở/đóng filter, thêm giỏ; console error bằng 0.
- [x] Browser smoke test `/checkout`: redirect đăng nhập đúng; console error bằng 0.
- [x] Browser smoke test `/login`: email → password và focus hoạt động; console error bằng 0.

Các mutation cần tài khoản theo role và backend có dữ liệu vẫn phải nằm trong regression suite của môi trường tích hợp; refactor này không thay đổi API hay quy tắc phân quyền.

## Ngoài phạm vi

- Không đổi API backend, dữ liệu seed hoặc quy tắc phân quyền.
- Không thêm state library mới.
- Không thay đổi nghiệp vụ chỉ để giảm số dòng file.
