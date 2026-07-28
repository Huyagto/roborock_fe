const PROCUREMENT_STATUS_LABELS = {
  PENDING_SUPERVISOR_APPROVAL: "Chờ quản lý chi nhánh duyệt",
  SUPERVISOR_APPROVED: "Quản lý chi nhánh đã duyệt",
  OPS_REVIEWING: "Bộ phận vận hành đang xử lý",
  WAITING_BOD_APPROVAL: "Chờ Ban điều hành phê duyệt",
  BOD_APPROVED: "Ban điều hành đã phê duyệt",
  WAITING_SUPERVISOR_RECEIPT: "Chờ quản lý chi nhánh tiếp nhận hàng nhà cung cấp",
  WAITING_WAREHOUSE_RECEIPT: "Chờ kho xác nhận nhập hàng nhà cung cấp",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
  COMPLETED: "Đã hoàn tất",
};

const SOURCING_DECISION_LABELS = {
  SUPPLIER_PURCHASE: "Cần nhập từ nhà cung cấp",
  INTERNAL_TRANSFER: "Đã tạo yêu cầu chuyển kho",
  NO_SUFFICIENT_INTERNAL_STOCK: "Không chi nhánh nào đủ số lượng",
  TRANSFER_NOT_FEASIBLE: "Không thể điều chuyển nội bộ",
  NO_INTERNAL_STOCK: "Không còn tồn nội bộ",
};

export function getProcurementStatusLabel(status) {
  return PROCUREMENT_STATUS_LABELS[String(status || "").toUpperCase()] || status || "Chưa xác định";
}

export function getSourcingDecisionLabel(decision) {
  return SOURCING_DECISION_LABELS[String(decision || "").toUpperCase()] || decision || "Chưa kiểm tra nguồn";
}

export function getOpsProcurementWaitingLabel(status) {
  const normalized = String(status || "").toUpperCase();
  if (normalized === "PENDING_SUPERVISOR_APPROVAL") return "Chờ quản lý chi nhánh";
  if (normalized === "WAITING_BOD_APPROVAL") return "Đang chờ Ban điều hành";
  if (normalized === "BOD_APPROVED") return "Tiếp tục tại Đơn mua nhà cung cấp";
  if (["REJECTED", "CANCELLED", "COMPLETED"].includes(normalized)) return getProcurementStatusLabel(normalized);
  return "Không có thao tác ở bước này";
}
