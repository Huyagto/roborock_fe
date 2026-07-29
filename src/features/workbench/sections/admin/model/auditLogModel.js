import {
  getFaultyStatusLabel,
  getOnlineOrderStatusLabel,
  getTransferStatusLabel,
  getWorkflowStatusLabel,
  getWorkflowTypeLabel,
} from "../../../../../shared/lib/operationalStatusLabels.js";
import { getProcurementStatusLabel } from "../../../../procurement/logic/model/procurementLabels.js";

const AUDIT_FIELD_LABELS = {
  id: "ID",
  sku: "SKU",
  name: "Tên sản phẩm",
  slug: "Đường dẫn",
  badge: "Nhãn",
  brand: "Thương hiệu",
  price: "Giá",
  salePrice: "Giá khuyến mãi",
  stock: "Tồn kho",
  status: "Trạng thái",
  description: "Mô tả",
  categoryId: "Danh mục",
  supplierId: "Nhà cung cấp",
  userId: "Người dùng",
  roleId: "Vai trò",
  fullName: "Họ tên",
  email: "Email",
  branchId: "Chi nhánh",
  branchIds: "Các chi nhánh",
  warehouseId: "Kho",
  productId: "Sản phẩm",
  faultyProductId: "Sản phẩm lỗi",
  caseId: "Hồ sơ",
  ticketId: "Phiếu",
  type: "Loại",
  source: "Nguồn tạo",
  note: "Ghi chú",
  reason: "Lý do",
  rejectionReason: "Lý do từ chối",
  shippingAddress: "Địa chỉ giao hàng",
  trackingNumber: "Mã vận chuyển",
  inspectionResult: "Kết quả kiểm tra",
};

const AUDIT_MODULE_LABELS = {
  "access-management": "Quản lý truy cập",
  workbench: "Vận hành",
  warranty: "Bảo hành",
  after_sales: "Hậu mãi",
  external_repair: "Sửa chữa ngoài bảo hành",
  procurement: "Nhập hàng",
  inventory: "Kho hàng",
  "content-management": "Quản lý nội dung",
  authentication: "Đăng nhập và bảo mật",
  shipping: "Giao hàng",
  payment: "Thanh toán",
  complaint: "Khiếu nại",
  transfer: "Điều chuyển kho",
  tech: "Kỹ thuật",
  goods_receipt: "Nhận hàng nhà cung cấp",
  purchase_order: "Đơn mua nhà cung cấp",
};

const AUDIT_ACTION_LABELS = {
  "online-order.status.update": "Cập nhật trạng thái đơn hàng trực tuyến",
  "online-order.detail.update": "Cập nhật thông tin đơn hàng trực tuyến",
  "pos.sale.create": "Tạo đơn bán hàng tại quầy",
  "pos-order.status.update": "Cập nhật trạng thái đơn hàng tại quầy",
  "pos-order.cancel": "Hủy đơn hàng tại quầy",
  "pos-order.dispatch": "Xuất kho đơn hàng tại quầy",
  "warehouse-pick.reject": "Từ chối yêu cầu xuất kho",
  "customer-ticket.create": "Tạo phiếu hỗ trợ khách hàng",
  "customer-ticket.status.update": "Cập nhật trạng thái phiếu hỗ trợ",
  "customer.create": "Tạo khách hàng",
  "customer.update": "Cập nhật khách hàng",
  "stocktaking.discrepancy.report": "Báo cáo chênh lệch kiểm kê",
  "stocktaking.discrepancy.review": "Xử lý chênh lệch kiểm kê",
  "stocktaking.status.update": "Cập nhật trạng thái kiểm kê",
  "procurement.create": "Tạo yêu cầu nhập hàng",
  "procurement.status.update": "Cập nhật trạng thái yêu cầu nhập hàng",
  "procurement.internal-transfer.create": "Tạo điều chuyển cho yêu cầu nhập hàng",
  "branch-report.send": "Gửi báo cáo chi nhánh",
  "faulty-product.escalate": "Trình sản phẩm lỗi lên Ban điều hành",
  "faulty-product.status.update": "Cập nhật trạng thái sản phẩm lỗi",
  "faulty-product.create": "Ghi nhận sản phẩm lỗi",
  "transfer.create": "Tạo yêu cầu điều chuyển kho",
  "transfer.status.update": "Cập nhật trạng thái điều chuyển kho",
  "transfer.reject": "Từ chối điều chuyển kho",
  "transfer.outbound_confirmed": "Xác nhận xuất điều chuyển",
  "transfer.receipt_confirmed": "Xác nhận nhận điều chuyển",
  "transfer.receipt_issue_reported": "Báo cáo chênh lệch nhận điều chuyển",
  "transfer.receiver_reassigned": "Phân công lại người nhận điều chuyển",
  "transfer.assign_receiver": "Phân công người nhận điều chuyển",
  "allocation.confirm": "Xác nhận phân bổ tồn kho",
  "allocation.cancel": "Hủy phân bổ tồn kho",
  "ops.source.selected": "Chọn nguồn điều chuyển cho yêu cầu nhập hàng",
  "user.role.update": "Cập nhật vai trò người dùng",
  "user.create": "Tạo người dùng",
  "user.profile.update": "Cập nhật hồ sơ người dùng",
  "user.branches.replace": "Cập nhật chi nhánh người dùng",
  "system.backup.create": "Tạo bản sao lưu hệ thống",
  "system.backup.restore": "Khôi phục bản sao lưu hệ thống",
  "role.create": "Tạo vai trò",
  "role.permissions.replace": "Cập nhật quyền của vai trò",
  "branch.create": "Tạo chi nhánh",
  "branch.update": "Cập nhật chi nhánh",
  "warranty.replacement_requested": "Đề xuất đổi sản phẩm bảo hành",
  "warranty.replacement_approved": "Duyệt đổi sản phẩm bảo hành",
  "warranty.replacement_rejected": "Yêu cầu kiểm tra lại sản phẩm bảo hành",
  "warranty.replacement_started": "Bắt đầu xuất sản phẩm bảo hành thay thế",
  "warranty.replacement_completed": "Hoàn tất đổi sản phẩm bảo hành",
  CREATE_SUPPLIER_RETURN: "Tạo phiếu trả nhà cung cấp",
  TRANSITION: "Chuyển trạng thái hồ sơ bảo hành",
  CREATE: "Tạo hồ sơ hậu mãi",
  "procurement.created": "Tạo yêu cầu nhập hàng",
  "transfer.discrepancy.resolve": "Xử lý chênh lệch điều chuyển",
  "external_repair.requested": "Đề xuất sửa chữa ngoài bảo hành",
  "external_repair.supervisor_approved": "Quản lý chi nhánh duyệt sửa chữa ngoài bảo hành",
  "external_repair.supervisor_rejected": "Quản lý chi nhánh từ chối sửa chữa ngoài bảo hành",
  "external_repair.operations_approved": "Bộ phận vận hành duyệt sửa chữa ngoài bảo hành",
  "external_repair.operations_rejected": "Bộ phận vận hành từ chối sửa chữa ngoài bảo hành",
  "external_repair.bod_approved": "Ban điều hành duyệt sửa chữa ngoài bảo hành",
  "external_repair.bod_rejected": "Ban điều hành từ chối sửa chữa ngoài bảo hành",
  "external_repair.technical_handed_over": "Kỹ thuật bàn giao sản phẩm cho kho",
  "external_repair.warehouse_received": "Kho tiếp nhận sản phẩm sửa chữa",
  "external_repair.sent": "Gửi sản phẩm đi sửa chữa ngoài",
  "external_repair.returned": "Nhận lại sản phẩm từ đơn vị sửa chữa",
  "external_repair.customer_delivered": "Bàn giao sản phẩm cho khách hàng",
};

const AUDIT_VALUE_LABELS = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Ngừng hoạt động",
  TECHNICAL_WALK_IN: "Kỹ thuật tạo trực tiếp",
  CUSTOMER_ONLINE: "Khách hàng tạo trực tuyến",
  APPROVE: "Duyệt",
  REJECT: "Từ chối",
  CANCEL: "Hủy",
  OPS_REVIEWING: "Bộ phận vận hành đang xử lý",
  WAITING_BOD_APPROVAL: "Chờ Ban điều hành phê duyệt",
  BOD_APPROVED: "Ban điều hành đã phê duyệt",
  WAITING_WAREHOUSE_RECEIPT: "Chờ kho xác nhận nhập hàng",
  PAID: "Đã thanh toán",
  PENDING_PAYMENT: "Chờ thanh toán",
  OPEN: "Mới tạo",
  IN_PROGRESS: "Đang xử lý",
  RESOLVED: "Đã xử lý",
};

const AUDIT_HIDDEN_KEYS = new Set([
  "createdAt",
  "updatedAt",
  "deletedAt",
  "images",
  "videos",
  "productImages",
  "category",
  "supplier",
]);

function safeStringify(value) {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function translateAuditStatus(value) {
  const rawValue = String(value || "");
  const directLabel = AUDIT_VALUE_LABELS[rawValue.toUpperCase()];
  if (directLabel) return directLabel;

  const formatters = [
    getOnlineOrderStatusLabel,
    getProcurementStatusLabel,
    getWorkflowStatusLabel,
    getTransferStatusLabel,
    getFaultyStatusLabel,
  ];
  for (const formatter of formatters) {
    const translated = formatter(rawValue);
    if (translated && translated !== rawValue) return translated;
  }

  return rawValue;
}

export function formatAuditPrimitive(value, fieldKey = "") {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (Array.isArray(value)) return String(value.length) + " mục";
  if (typeof value === "object") return "Dữ liệu phức tạp";
  if (fieldKey === "status") return translateAuditStatus(value);
  if (fieldKey === "type") return getWorkflowTypeLabel(value, String(value));
  if (["source", "action"].includes(fieldKey)) {
    return AUDIT_VALUE_LABELS[String(value).toUpperCase()] || String(value);
  }
  return String(value);
}

export function getAuditModuleLabel(module) {
  const value = String(module || "").trim();
  return AUDIT_MODULE_LABELS[value.toLowerCase()] || "Hoạt động hệ thống";
}

export function getAuditActionLabel(action, module = "") {
  const value = String(action || "").trim();
  const moduleValue = String(module || "").trim().toLowerCase();
  if (!value) return "Hoạt động hệ thống";
  if (value === "CREATE" && moduleValue === "complaint") return "Tạo khiếu nại";
  if (AUDIT_ACTION_LABELS[value]) return AUDIT_ACTION_LABELS[value];

  if (value.startsWith("procurement.")) return "Cập nhật yêu cầu nhập hàng";
  if (value.startsWith("transfer.")) return "Cập nhật điều chuyển kho";
  if (value.startsWith("stocktaking.")) return "Cập nhật kiểm kê kho";
  if (value.startsWith("faulty-product.")) return "Cập nhật sản phẩm lỗi";
  if (value.startsWith("allocation.")) return "Cập nhật phân bổ tồn kho";
  if (value.startsWith("external_repair.")) return "Cập nhật sửa chữa ngoài bảo hành";
  if (value.startsWith("warranty.")) return "Cập nhật hồ sơ bảo hành";
  if (value.startsWith("customer.")) return "Cập nhật khách hàng";
  if (value.startsWith("ticket.")) return "Cập nhật phiếu hỗ trợ";
  if (value.startsWith("pos-order.")) return "Cập nhật đơn hàng tại quầy";
  if (value.startsWith("customer-ticket.")) return "Cập nhật phiếu hỗ trợ khách hàng";
  if (value.startsWith("branch-report.")) return "Cập nhật báo cáo chi nhánh";
  if (value.startsWith("warehouse-pick.")) return "Cập nhật yêu cầu xuất kho";
  if (value.startsWith("goods_receipt.")) return "Cập nhật phiếu nhận hàng nhà cung cấp";
  if (value.startsWith("purchase_order.")) return "Cập nhật đơn mua nhà cung cấp";
  if (value.startsWith("tech.")) return "Cập nhật xử lý kỹ thuật";

  return "Hoạt động hệ thống";
}

export function getAuditDescriptionLabel(auditLog = {}) {
  const description = String(auditLog.description || "").trim();
  if (!description) return getAuditActionLabel(auditLog.action, auditLog.module);

  let match = description.match(/^Updated online order #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i);
  if (match) {
    return "Đã cập nhật đơn hàng trực tuyến #" + match[1]
      + " từ " + translateAuditStatus(match[2])
      + " sang " + translateAuditStatus(match[3]) + ".";
  }

  match = description.match(/^Updated online order #(\d+) details$/i);
  if (match) return "Đã cập nhật thông tin đơn hàng trực tuyến #" + match[1] + ".";

  const statusTransitionPatterns = [
    [/^Updated POS order #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "đơn hàng tại quầy"],
    [/^Updated procurement #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "yêu cầu nhập hàng"],
    [/^Updated faulty product #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "sản phẩm lỗi"],
    [/^Updated stocktaking #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "phiếu kiểm kê"],
    [/^Updated ticket #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "phiếu hỗ trợ"],
    [/^Updated transfer #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "yêu cầu điều chuyển"],
    [/^Transfer #(\d+): ([A-Z_]+) -> ([A-Z_]+)$/i, "yêu cầu điều chuyển"],
    [/^Goods receipt #(\d+): ([A-Z_]+) -> ([A-Z_]+)$/i, "phiếu nhận hàng"],
  ];

  for (const [pattern, entityLabel] of statusTransitionPatterns) {
    match = description.match(pattern);
    if (match) {
      return "Đã cập nhật " + entityLabel + " #" + match[1]
        + " từ " + translateAuditStatus(match[2])
        + " sang " + translateAuditStatus(match[3]) + ".";
    }
  }

  match = description.match(/^Purchase order (.+): ([A-Z_]+) -> ([A-Z_]+)$/i);
  if (match) {
    return "Đã cập nhật đơn mua nhà cung cấp " + match[1]
      + " từ " + translateAuditStatus(match[2])
      + " sang " + translateAuditStatus(match[3]) + ".";
  }

  const descriptionPatterns = [
    [/^Product received and matched to the selected device code$/i, "Đã tiếp nhận sản phẩm và đối chiếu đúng mã thiết bị đã chọn."],
    [/^Technical inspection started$/i, "Kỹ thuật viên đã bắt đầu kiểm tra sản phẩm."],
    [/^Customer approved supplier return$/i, "Khách hàng đã đồng ý gửi sản phẩm đến nhà cung cấp."],
    [/^Customer declined supplier return$/i, "Khách hàng đã từ chối gửi sản phẩm đến nhà cung cấp."],
    [/^Warranty replacement completed$/i, "Đã hoàn tất đổi sản phẩm bảo hành."],
    [/^Customer confirmed product handover$/i, "Khách hàng đã xác nhận nhận sản phẩm."],
    [/^Technical handed the customer robot to Warehouse$/i, "Kỹ thuật viên đã bàn giao sản phẩm của khách cho kho."],
    [/^Warehouse received the customer robot from Technical$/i, "Kho đã tiếp nhận sản phẩm của khách từ bộ phận kỹ thuật."],
    [/^Sent to (.+)$/i, "Đã gửi sản phẩm đến $1 để sửa chữa."],
    [/^External repair robot delivered to customer$/i, "Đã bàn giao sản phẩm sửa chữa ngoài bảo hành cho khách hàng."],
    [/^Updated role for user (.+)$/i, "Đã cập nhật vai trò cho người dùng $1."],
    [/^Created user (.+)$/i, "Đã tạo người dùng $1."],
    [/^Updated profile for user (.+)$/i, "Đã cập nhật hồ sơ người dùng $1."],
    [/^Updated branch assignment for (.+)$/i, "Đã cập nhật chi nhánh phụ trách cho $1."],
    [/^Created system backup (.+)$/i, "Đã tạo bản sao lưu hệ thống $1."],
    [/^Restored system backup (.+)$/i, "Đã khôi phục bản sao lưu hệ thống $1."],
    [/^Created role (.+)$/i, "Đã tạo vai trò $1."],
    [/^Replaced permissions for role (.+)$/i, "Đã cập nhật quyền cho vai trò $1."],
    [/^Created branch (.+)$/i, "Đã tạo chi nhánh $1."],
    [/^Updated branch (.+)$/i, "Đã cập nhật chi nhánh $1."],
    [/^Replacement requested for (.+)$/i, "Đã đề xuất đổi sản phẩm cho hồ sơ $1."],
    [/^Warehouse started replacement for (.+)$/i, "Kho đã bắt đầu xuất sản phẩm thay thế cho hồ sơ $1."],
    [/^Warranty replacement completed for (.+)$/i, "Đã hoàn tất đổi sản phẩm bảo hành cho hồ sơ $1."],
    [/^Created procurement request #(\d+)$/i, "Đã tạo yêu cầu nhập hàng #$1."],
    [/^Created POS order #(\d+)$/i, "Đã tạo đơn hàng tại quầy #$1."],
    [/^Cancelled POS order #(\d+)$/i, "Đã hủy đơn hàng tại quầy #$1."],
    [/^Dispatched POS order #(\d+)$/i, "Đã xuất kho đơn hàng tại quầy #$1."],
    [/^Rejected (.+) warehouse pick request #(\d+)$/i, "Đã từ chối yêu cầu xuất kho #$2."],
    [/^OPS selected transfer #(\d+) for procurement #(\d+)$/i, "Bộ phận vận hành đã chọn điều chuyển #$1 cho yêu cầu nhập hàng #$2."],
    [/^Escalated faulty product #(\d+) to BOD$/i, "Đã trình sản phẩm lỗi #$1 lên Ban điều hành."],
    [/^Sent branch report for (.+)$/i, "Đã gửi báo cáo của chi nhánh $1."],
    [/^Reported faulty product #(\d+)$/i, "Đã ghi nhận sản phẩm lỗi #$1."],
    [/^Reported discrepancy workflow for stocktaking #(\d+)$/i, "Đã báo cáo chênh lệch kiểm kê #$1."],
    [/^Reviewed discrepancy workflow for stocktaking #(\d+)$/i, "Đã xử lý chênh lệch kiểm kê #$1."],
    [/^Created transfer #(\d+) from procurement request #(\d+)$/i, "Đã tạo điều chuyển #$1 từ yêu cầu nhập hàng #$2."],
    [/^Created transfer request #(\d+)$/i, "Đã tạo yêu cầu điều chuyển #$1."],
    [/^Resolved discrepancy #(\d+) of transfer #(\d+)$/i, "Đã xử lý chênh lệch #$1 của điều chuyển #$2."],
    [/^Assigned transfer #(\d+) receiver to user #(\d+)$/i, "Đã phân công người dùng #$2 nhận điều chuyển #$1."],
    [/^Created customer (.+)$/i, "Đã tạo khách hàng $1."],
    [/^Updated customer (.+)$/i, "Đã cập nhật khách hàng $1."],
    [/^Created customer ticket #(\d+)$/i, "Đã tạo phiếu hỗ trợ khách hàng #$1."],
    [/^Chatbot created complaint #(\d+)$/i, "Trợ lý trực tuyến đã tạo khiếu nại #$1."],
    [/^Posted goods receipt #(\d+)$/i, "Đã cập nhật tồn kho từ phiếu nhận hàng #$1."],
    [/^Warehouse rejected goods receipt #(\d+)$/i, "Kho đã từ chối phiếu nhận hàng #$1."],
    [/^Assigned goods receipt #(\d+) to user #(\d+)$/i, "Đã phân công người dùng #$2 nhận phiếu hàng #$1."],
  ];

  for (const [pattern, replacement] of descriptionPatterns) {
    if (pattern.test(description)) return description.replace(pattern, replacement);
  }

  if (auditLog.action === "CREATE_SUPPLIER_RETURN") {
    match = description.match(/^Created (.+) from (.+)$/i);
    if (match) return "Đã tạo phiếu trả nhà cung cấp " + match[1] + " từ hồ sơ " + match[2] + ".";
  }

  if (auditLog.action === "CREATE" && auditLog.module === "after_sales") {
    match = description.match(/^Created (.+)$/i);
    if (match) return "Đã tạo hồ sơ hậu mãi " + match[1] + ".";
  }
  match = description.match(/^Procurement #(\d+): ([A-Z_]+) -> ([A-Z_]+)$/i);
  if (match) {
    return "Yêu cầu nhập hàng #" + match[1]
      + ": " + translateAuditStatus(match[2])
      + " sang " + translateAuditStatus(match[3]) + ".";
  }

  if (
    description === auditLog.action
    || /^(Assigned|Cancelled|Confirmed|Created|Dispatched|Escalated|Posted|Rejected|Replaced|Reported|Resolved|Restored|Reviewed|Selected|Sent|Updated)\b/i.test(description)
  ) {
    return getAuditActionLabel(auditLog.action, auditLog.module);
  }

  return description;
}

export function getAuditChanges(oldValue, newValue) {
  const oldData = oldValue && typeof oldValue === "object" ? oldValue : {};
  const newData = newValue && typeof newValue === "object" ? newValue : {};
  const keys = new Set([...Object.keys(oldData), ...Object.keys(newData)]);

  return Array.from(keys)
    .filter((key) => !AUDIT_HIDDEN_KEYS.has(key))
    .map((key) => ({
      key,
      label: AUDIT_FIELD_LABELS[key] || key,
      oldValue: oldData[key],
      newValue: newData[key],
    }))
    .filter((item) => safeStringify(item.oldValue) !== safeStringify(item.newValue));
}
