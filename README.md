# RoboPremium Frontend

Repository: [Huyagto/roborock_fe](https://github.com/Huyagto/roborock_fe)

Đây là frontend của hệ thống RoboPremium, xây dựng bằng Next.js. Dự án được chia theo hướng 2 repo:

- `roborock_fe`: frontend
- `roborock_be`: backend

Hai người cùng làm full-stack theo từng màn hình/feature. Mỗi màn có một người chịu trách nhiệm chính để tránh đụng việc.

## Thành viên

| Thành viên | Vai trò |
| --- | --- |
| Gia Huy | Owner chính các màn được phân cho Gia Huy |
| Đời | Owner chính các màn được phân cho Đời |

## Cài đặt và chạy dự án

```bash
pnpm install
pnpm dev
```

Mở trình duyệt tại:

```text
http://localhost:3000
```

Build production:

```bash
pnpm build
```

## Quy tắc làm việc

- Mỗi màn chỉ có một owner chính.
- Owner làm đủ route, UI, loading, error, success và kiểm tra permission visibility ở frontend.
- Backend tương ứng cần có route, controller, service, validation và authorization.
- API contract cập nhật trực tiếp trong backend tại `docs/API.md` hoặc `docs/openapi.yaml`.
- Mỗi feature dùng cùng tên branch ở cả frontend và backend, ví dụ `feature/cart`.
- Không commit trực tiếp vào `main`.
- Luôn pull `develop` trước khi tạo migration hoặc làm feature mới.
- Người không phải owner chính sẽ review PR.

## Phân chia màn hình

### Customer

| Gia Huy | Đời |
| --- | --- |
| Homepage | Product Detail |
| Product Listing | Compare |
| Cart | Login/Register |
| Address | Branch Selection |
| Payment | Checkout |
| Order Detail | Order List |
| Support Center | Tracking |
| Return Status | Ticket |
| Warranty Lookup | Return Request |
|  | Refund Status |
|  | Profile |

### POS

| Gia Huy | Đời |
| --- | --- |
| Dashboard | New Order |
| Order Detail | Warehouse Request |
| Order Search | Payment Confirmation |
| Return Proposal | Receipt Preview |

### CSKH

| Gia Huy | Đời |
| --- | --- |
| Online Order Queue | Online Order Detail |
| Ticket Detail | Delivery Exception |
| Refund Proposal | Return Proposal |
|  | Contact Log |

### Warehouse

| Gia Huy | Đời |
| --- | --- |
| Dashboard | My Tasks |
| Picking | Packing |
| Goods Receiving | Transfer Out |
| Quarantine | Transfer In |
| Serial Validation | Return Receiving |
|  | Inventory Count |

### Technical

| Gia Huy | Đời |
| --- | --- |
| Inspection Queue | Inspection Detail |
| Draft Diagnosis | Repair Detail |
| Evidence View | Submitted Diagnosis |
|  | Serial History |

### Store Supervisor

| Gia Huy | Đời |
| --- | --- |
| Branch Dashboard | Request Inbox |
| Stock Request Detail | Transfer Source Review |
| Goods Receipt Confirmation | Transfer Destination Review |
| Technical Result Review | Refund Review |
|  | Schedule |
|  | Delegation View |

### Level 3

| Gia Huy | Đời |
| --- | --- |
| Operations Multi-Branch Inventory | Operations Transfer Detail |
| Purchase Request | Refund Review |
| Product List | Supplier Return |
| Pricing | Product Edit |
| HR Employee List | Warranty |
| Role Assignment | Branch Availability |
|  | HR Employee Detail |
|  | Branch Assignment |
|  | Delegation |

### Level 4 / Admin

| Gia Huy | Đời |
| --- | --- |
| BOD Approval Inbox | BOD Approval Detail |
| Role Management | Refund Approval |
| Permission Management | Workflow Management |
|  | Audit Logs |
|  | System Settings |

## Công việc chung bắt buộc

- Chốt Auth, access token, refresh token và `/auth/me`.
- Chốt Role, Permission và quy tắc Level 1 -> Level 2 -> Level 3 -> Level 4.
- Chốt schema lõi: User, Role, Branch, Product, Inventory, Order, OrderItem, Payment.
- Chốt format response và error.
- Seed dữ liệu tối thiểu: role, branch, product.
- Chốt naming convention cho route, API, trạng thái và permission.
- Chốt Git workflow: `main`, `develop` và feature branches.

## Thứ tự ưu tiên

| Giai đoạn | Phạm vi |
| --- | --- |
| Giai đoạn 1 | Auth, Role/Permission, Branch, Product, Inventory, Order base |
| Giai đoạn 2 | Customer catalog -> Cart -> Checkout -> Payment -> Order |
| Giai đoạn 3 | POS và Customer Service |
| Giai đoạn 4 | Warehouse, Technical và Store Supervisor |
| Giai đoạn 5 | Operations, Product Manager, HR, BOD và System Admin |

## Definition of Done

- Màn chạy được và nối đúng API.
- Backend kiểm tra đúng role/permission.
- Dữ liệu được đọc/ghi đúng database.
- Có loading, error và success cơ bản.
- Không vượt cấp workflow.
- Lint/build không lỗi nghiêm trọng.
- Có PR và review chéo.
