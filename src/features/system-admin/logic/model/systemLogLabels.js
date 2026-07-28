const ACTIVITY_MODULE_LABELS = {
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

const ACTIVITY_ACTION_LABELS = {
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
  "procurement.created": "Tạo yêu cầu nhập hàng",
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
  "transfer.discrepancy.resolve": "Xử lý chênh lệch điều chuyển",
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
  "goods_receipt.assign_receiver": "Phân công người nhận hàng",
  "goods_receipt.receiver_reassigned": "Phân công lại người nhận hàng",
  "goods_receipt.rejected": "Từ chối nhận hàng",
  "goods_receipt.posted": "Cập nhật hàng vào kho",
  "warranty.replacement_requested": "Đề xuất đổi sản phẩm bảo hành",
  "warranty.replacement_approved": "Duyệt đổi sản phẩm bảo hành",
  "warranty.replacement_rejected": "Yêu cầu kiểm tra lại sản phẩm bảo hành",
  "warranty.replacement_started": "Bắt đầu xuất sản phẩm bảo hành thay thế",
  "warranty.replacement_completed": "Hoàn tất đổi sản phẩm bảo hành",
  CREATE_SUPPLIER_RETURN: "Tạo phiếu trả nhà cung cấp",
  TRANSITION: "Chuyển trạng thái hồ sơ bảo hành",
  CREATE: "Tạo hồ sơ nghiệp vụ",
};

const STATUS_LABELS = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Ngừng hoạt động",
  DRAFT: "Bản nháp",
  PENDING: "Chờ xử lý",
  PENDING_CONFIRMATION: "Chờ xác nhận đơn",
  CONFIRMED: "Đã xác nhận",
  PREPARING: "Đang chuẩn bị hàng",
  READY_TO_SHIP: "Sẵn sàng giao hàng",
  SHIPPING: "Đang giao hàng",
  DELIVERED: "Đã giao hàng",
  PAID: "Đã thanh toán",
  PENDING_PAYMENT: "Chờ thanh toán",
  APPROVED: "Đã duyệt",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
  COMPLETED: "Đã hoàn tất",
  IN_TRANSIT: "Đang vận chuyển",
  PARTIALLY_RECEIVED: "Đã nhận một phần",
  FULLY_RECEIVED: "Đã nhận đủ",
  DISCREPANCY_REPORTED: "Đã báo cáo chênh lệch",
  POSTED: "Đã cập nhật tồn kho",
  OPS_REVIEWING: "Bộ phận vận hành đang xử lý",
  WAITING_BOD_APPROVAL: "Chờ Ban điều hành phê duyệt",
  BOD_APPROVED: "Ban điều hành đã phê duyệt",
  WAITING_WAREHOUSE_RECEIPT: "Chờ kho xác nhận nhập hàng",
  OPEN: "Mới tạo",
  IN_PROGRESS: "Đang xử lý",
  RESOLVED: "Đã xử lý",
};

const ERROR_CODE_LABELS = {
  SSE_CONNECTION_LIMIT: "Vượt giới hạn kết nối thời gian thực",
  PERMISSION_DENIED: "Không có quyền truy cập",
  AUTHENTICATION_REQUIRED: "Chưa xác thực",
  INVALID_CREDENTIALS: "Thông tin đăng nhập không hợp lệ",
  INVALID_REFRESH_TOKEN: "Phiên làm mới không hợp lệ",
  VALIDATION_ERROR: "Dữ liệu không hợp lệ",
  RESOURCE_NOT_FOUND: "Không tìm thấy dữ liệu",
  CONFLICT: "Xung đột dữ liệu",
  REQUEST_ERROR: "Yêu cầu không hợp lệ",
  INTERNAL_ERROR: "Lỗi nội bộ hệ thống",
  RATE_LIMITED: "Vượt giới hạn yêu cầu",
};

const ERROR_MESSAGE_LABELS = {
  "too many realtime connections": "Có quá nhiều kết nối thời gian thực đang mở.",
  "invalid credentials": "Email hoặc mật khẩu không chính xác.",
  "invalid refresh token": "Phiên đăng nhập làm mới không hợp lệ.",
  "internal server error": "Hệ thống gặp lỗi nội bộ.",
  "validation error": "Dữ liệu gửi lên không hợp lệ.",
  unauthorized: "Yêu cầu chưa được xác thực.",
  forbidden: "Bạn không có quyền thực hiện yêu cầu này.",
  "not found": "Không tìm thấy dữ liệu được yêu cầu.",
};

const HTTP_STATUS_LABELS = {
  400: "Yêu cầu không hợp lệ",
  401: "Chưa xác thực",
  403: "Bị từ chối",
  404: "Không tìm thấy",
  409: "Xung đột dữ liệu",
  422: "Dữ liệu không hợp lệ",
  429: "Quá nhiều yêu cầu",
  500: "Lỗi máy chủ",
  502: "Lỗi cổng kết nối",
  503: "Dịch vụ không khả dụng",
};

function statusLabel(status) {
  const value = String(status || "").toUpperCase();
  return STATUS_LABELS[value] || "Trạng thái hệ thống";
}

function httpStatusText(status) {
  return HTTP_STATUS_LABELS[Number(status)] || "Lỗi yêu cầu";
}

export function getSystemActivityModuleLabel(module) {
  const value = String(module || "").trim().toLowerCase();
  return ACTIVITY_MODULE_LABELS[value] || "Hoạt động hệ thống";
}

export function getSystemActivityActionLabel(action, module = "") {
  const value = String(action || "").trim();
  const moduleValue = String(module || "").trim().toLowerCase();
  if (value === "CREATE" && moduleValue === "complaint") return "Tạo khiếu nại";
  if (ACTIVITY_ACTION_LABELS[value]) return ACTIVITY_ACTION_LABELS[value];
  if (value.startsWith("purchase_order.")) return "Cập nhật đơn mua nhà cung cấp";
  if (value.startsWith("goods_receipt.")) return "Cập nhật phiếu nhận hàng";
  if (value.startsWith("procurement.")) return "Cập nhật yêu cầu nhập hàng";
  if (value.startsWith("transfer.")) return "Cập nhật điều chuyển kho";
  if (value.startsWith("stocktaking.")) return "Cập nhật kiểm kê kho";
  if (value.startsWith("faulty-product.")) return "Cập nhật sản phẩm lỗi";
  if (value.startsWith("external_repair.")) return "Cập nhật sửa chữa ngoài bảo hành";
  if (value.startsWith("warranty.")) return "Cập nhật hồ sơ bảo hành";
  if (value.startsWith("content.") || value.startsWith("product.")) return "Cập nhật nội dung sản phẩm";
  if (value.startsWith("tech.")) return "Cập nhật xử lý kỹ thuật";
  return "Hoạt động hệ thống";
}

export function getSystemActivityDescriptionLabel(log = {}) {
  const description = String(log.description || "").trim();
  if (!description) return getSystemActivityActionLabel(log.action, log.module);

  const transitionPatterns = [
    [/^Updated online order #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "đơn hàng trực tuyến"],
    [/^Updated POS order #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "đơn hàng tại quầy"],
    [/^Updated procurement #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "yêu cầu nhập hàng"],
    [/^Updated faulty product #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "sản phẩm lỗi"],
    [/^Updated stocktaking #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "phiếu kiểm kê"],
    [/^Updated ticket #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "phiếu hỗ trợ"],
    [/^Updated transfer #(\d+) from ([A-Z_]+) to ([A-Z_]+)$/i, "yêu cầu điều chuyển"],
    [/^Transfer #(\d+): ([A-Z_]+) -> ([A-Z_]+)$/i, "yêu cầu điều chuyển"],
    [/^Goods receipt #(\d+): ([A-Z_]+) -> ([A-Z_]+)$/i, "phiếu nhận hàng"],
  ];

  for (const [pattern, entityLabel] of transitionPatterns) {
    const match = description.match(pattern);
    if (match) {
      return "Đã cập nhật " + entityLabel + " #" + match[1]
        + " từ " + statusLabel(match[2])
        + " sang " + statusLabel(match[3]) + ".";
    }
  }

  let match = description.match(/^Purchase order (.+): ([A-Z_]+) -> ([A-Z_]+)$/i);
  if (match) {
    return "Đã cập nhật đơn mua nhà cung cấp " + match[1]
      + " từ " + statusLabel(match[2])
      + " sang " + statusLabel(match[3]) + ".";
  }

  const descriptionPatterns = [
    [/^Updated online order #(\d+) details$/i, "Đã cập nhật thông tin đơn hàng trực tuyến #$1."],
    [/^Updated role for user (.+)$/i, "Đã cập nhật vai trò cho người dùng $1."],
    [/^Created user (.+)$/i, "Đã tạo người dùng $1."],
    [/^Updated profile for user (.+)$/i, "Đã cập nhật hồ sơ người dùng $1."],
    [/^Updated branch assignment for (.+)$/i, "Đã cập nhật chi nhánh phụ trách cho $1."],
    [/^Created branch (.+)$/i, "Đã tạo chi nhánh $1."],
    [/^Updated branch (.+)$/i, "Đã cập nhật chi nhánh $1."],
    [/^Posted goods receipt #(\d+)$/i, "Đã cập nhật tồn kho từ phiếu nhận hàng #$1."],
    [/^Assigned goods receipt #(\d+) to user #(\d+)$/i, "Đã phân công người dùng #$2 nhận phiếu hàng #$1."],
    [/^Created POS order #(\d+)$/i, "Đã tạo đơn hàng tại quầy #$1."],
    [/^Cancelled POS order #(\d+)$/i, "Đã hủy đơn hàng tại quầy #$1."],
    [/^Dispatched POS order #(\d+)$/i, "Đã xuất kho đơn hàng tại quầy #$1."],
    [/^Created procurement request #(\d+)$/i, "Đã tạo yêu cầu nhập hàng #$1."],
    [/^Created transfer request #(\d+)$/i, "Đã tạo yêu cầu điều chuyển #$1."],
    [/^Created customer (.+)$/i, "Đã tạo khách hàng $1."],
    [/^Updated customer (.+)$/i, "Đã cập nhật khách hàng $1."],
    [/^Created customer ticket #(\d+)$/i, "Đã tạo phiếu hỗ trợ khách hàng #$1."],
    [/^Created system backup (.+)$/i, "Đã tạo bản sao lưu hệ thống $1."],
    [/^Restored system backup (.+)$/i, "Đã khôi phục bản sao lưu hệ thống $1."],
  ];

  for (const [pattern, replacement] of descriptionPatterns) {
    if (pattern.test(description)) return description.replace(pattern, replacement);
  }

  match = description.match(/^Procurement #(\d+): ([A-Z_]+) -> ([A-Z_]+)$/i);
  if (match) {
    return "Yêu cầu nhập hàng #" + match[1] + ": "
      + statusLabel(match[2]) + " sang " + statusLabel(match[3]) + ".";
  }

  if (/[À-ỹ]/.test(description)) return description;
  return getSystemActivityActionLabel(log.action, log.module);
}

export function getSystemHttpStatusLabel(status) {
  const value = Number(status);
  return Number.isFinite(value)
    ? String(value) + " · " + httpStatusText(value)
    : "Không xác định";
}

export function getSystemErrorCodeLabel(error = {}) {
  const code = String(error.code || "").trim().toUpperCase();
  return ERROR_CODE_LABELS[code] || httpStatusText(error.status);
}

export function getSystemErrorMessageLabel(error = {}) {
  const message = String(error.message || "").trim();
  const translated = ERROR_MESSAGE_LABELS[message.toLowerCase()];
  if (translated) return translated;
  if (/[À-ỹ]/.test(message)) return message;
  return getSystemErrorCodeLabel(error);
}