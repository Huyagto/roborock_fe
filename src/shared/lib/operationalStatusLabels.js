export function getPosOrderStatusLabel(status) {
  switch (String(status || "").toUpperCase()) {
    case "PAID":
      return "Chờ kho xác nhận";
    case "COMPLETED":
      return "Đã xuất kho/Hoàn thành";
    case "CANCELLED":
      return "Đã hủy";
    case "PENDING_PAYMENT":
      return "Chờ thanh toán";
    default:
      return status;
  }
}

export function getOnlineOrderStatusLabel(status) {
  switch (String(status || "").toUpperCase()) {
    case "PENDING_CONFIRMATION":
      return "Chờ xác nhận đơn";
    case "CONFIRMED":
      return "Đã xác nhận đơn";
    case "PREPARING":
      return "Chờ xác nhận lấy hàng";
    case "READY_TO_SHIP":
      return "Đã lấy hàng - sẵn sàng giao";
    case "SHIPPING":
      return "Đang giao hàng";
    case "DELIVERED":
      return "Đã giao hàng";
    case "DELIVERY_FAILED":
      return "Giao thất bại";
    case "RETURNING_TO_WAREHOUSE":
      return "Đang hoàn về kho";
    case "RETURNED_TO_WAREHOUSE":
      return "Kho đã nhận hàng hoàn";
    case "DEPOSIT_REVIEW":
      return "Chờ Supervisor xử lý tiền cọc";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return status || "Chưa rõ";
  }
}

export function getWarehousePickRequestStatusLabel(item) {
  if (item?.type === "pos") {
    return item?.status === "COMPLETED"
      ? "Đã xuất kho/Hoàn thành"
      : "Chờ kho xác nhận";
  }

  return getOnlineOrderStatusLabel(item?.status);
}

// Presentation labels shared by operational feature modules.
const WORKFLOW_STATUS_LABELS = {
  DRAFT: "Bản nháp",
  SUBMITTED: "Đã gửi",
  PENDING: "Chờ duyệt",
  REQUESTED: "Đã yêu cầu",
  PENDING_SUPERVISOR_APPROVAL: "Chờ quản lý chi nhánh duyệt",
  SUPERVISOR_APPROVED: "Quản lý chi nhánh đã duyệt",
  WAITING_SUPERVISOR_RECEIPT: "Chờ quản lý chi nhánh tiếp nhận",
  WAITING_WAREHOUSE_RECEIPT: "Chờ kho xác nhận nhập hàng",
  WAITING_STORE_APPROVAL: "Chờ cửa hàng duyệt",
  STORE_APPROVED: "Cửa hàng đã duyệt",
  OPS_REVIEWING: "OPS đang xử lý",
  SOURCING: "Đang tìm nguồn hàng",
  PARTIALLY_FULFILLED: "Đã bổ sung một phần",
  FULFILLED: "Đã bổ sung đủ",
  NEED_MORE_INFO: "Cần bổ sung thông tin",
  WAITING_BOD_APPROVAL: "Chờ BOD duyệt",
  BOD_APPROVED: "BOD đã duyệt",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
  SENT_TO_SUPPLIER: "Đã gửi nhà cung cấp",
  SUPPLIER_CONFIRMED: "Nhà cung cấp đã xác nhận",
  SUPPLIER_REJECTED: "Nhà cung cấp đã từ chối",
  DELAYED: "Nhà cung cấp báo trễ",
  COUNTING: "Đang kiểm đếm",
  COUNTED: "Đã kiểm đếm",
  QC_PENDING: "Chờ kiểm tra chất lượng",
  STORE_REVIEWING: "Quản lý chi nhánh đang đối chiếu",
  RECOUNT_REQUIRED: "Yêu cầu kiểm đếm lại",
  CONFIRMED: "Đã xác nhận",
  POSTED: "Đã cập nhật tồn kho",
  PARTIALLY_RECEIVED: "Đã nhận một phần",
  FULLY_RECEIVED: "Đã nhận đủ",
  CLOSED: "Đã đóng",
  SERVICE_REVIEWING: "Dịch vụ đang tiếp nhận",
  WAITING_FOR_PRODUCT: "Chờ tiếp nhận sản phẩm",
  APPROVED_FOR_RECEIPT: "Được phép nhận sản phẩm",
  SERIAL_MISMATCH: "Mã thiết bị không khớp",
  WAITING_CUSTOMER: "Chờ khách hàng",
  PRODUCT_RECEIVED: "Đã nhận sản phẩm",
  TECH_RECHECK_REQUIRED: "Technical cần kiểm tra lại",
  TECH_INSPECTING: "Technical đang kiểm tra",
  INSPECTING: "Đang kiểm tra",
  WAITING_REPLACEMENT_APPROVAL: "Chờ duyệt đổi máy bảo hành",
  REPLACEMENT_APPROVED: "Đã duyệt đổi máy bảo hành",
  WAITING_CUSTOMER_SUPPLIER_CONFIRMATION: "Chờ khách xác nhận gửi nhà cung cấp",
  WAITING_SUPPLIER_DISPATCH: "Chờ tạo lô gửi nhà cung cấp",
  READY_TO_DELIVER_REPLACEMENT: "Sẵn sàng giao sản phẩm thay thế",
  READY_TO_RETURN: "Sẵn sàng trả sản phẩm",
  RETURN_APPROVED: "Đã duyệt trả hàng",
  EXCHANGE_APPROVED: "Đã duyệt đổi hàng",
  REPAIR_APPROVED: "Đã duyệt sửa chữa",
  REPAIRING: "Đang sửa chữa",
  WARRANTY: "Đang xử lý bảo hành",
  DISPOSAL: "Chờ phê duyệt tiêu hủy",
  DESTROYED: "Đã tiêu hủy",
  QUALITY_CHECK: "Đang kiểm định",
  READY_FOR_HANDOVER: "Sẵn sàng bàn giao",
  COMPLETED: "Hoàn tất",
  SUBMITTED_TO_OPS: "Đã gửi OPS",
  WAITING_SUPERVISOR_APPROVAL: "Chờ Supervisor chi nhánh duyệt",
  SUPERVISOR_REJECTED: "Supervisor yêu cầu chỉnh sửa",
  OPS_REJECTED: "OPS yêu cầu chỉnh sửa",
  BOD_REJECTED: "BOD từ chối",
  WAITING_SUPPLIER_RMA: "Sẵn sàng đóng gói",
  READY_TO_PACK: "Sẵn sàng đóng gói",
  PACKED: "Đã đóng gói",
  SHIPPED: "Đã gửi nhà cung cấp",
  SUPPLIER_RECEIVED: "Nhà cung cấp đã nhận",
  PARTIALLY_SETTLED: "Đối soát một phần",
  WAITING_SUPPLIER_RESOLUTION: "Chờ nhà cung cấp xử lý",
  SETTLED: "Đã đối soát",
  WAITING_SUPERVISOR_REPAIR_APPROVAL: "Chờ Supervisor duyệt sửa ngoài",
  TECHNICAL_REPAIR_REVIEW_REQUIRED: "Technical cần xử lý lại",
  WAITING_OPERATIONS_REPAIR_APPROVAL: "Chờ Operations duyệt sửa ngoài",
  SUPERVISOR_REPAIR_REVIEW_REQUIRED: "Supervisor cần xem xét lại",
  WAITING_BOD_REPAIR_APPROVAL: "Chờ BOD duyệt sửa ngoài",
  OPERATIONS_REPAIR_REVIEW_REQUIRED: "Operations cần xem xét lại",
  WAITING_TECH_HANDOVER_TO_WAREHOUSE: "Chờ Technical bàn giao robot cho Warehouse",
  WAITING_WAREHOUSE_EXTERNAL_RECEIPT: "Chờ Warehouse xác nhận nhận robot",
  WAITING_WAREHOUSE_EXTERNAL_SEND: "Chờ Warehouse gửi sửa ngoài",
  WAITING_EXTERNAL_REPAIR: "Đang gửi NCC sửa",
  WAITING_CUSTOMER_PICKUP: "Chờ khách nhận robot",
};

const STOCKTAKING_STATUS_LABELS = {
  DRAFT: "Bản nháp",
  COUNTING: "Đang kiểm đếm",
  SUBMITTED: "Đã gửi kiểm kê",
  STORE_REVIEWING: "Quản lý chi nhánh đang đối chiếu",
  RECOUNT_REQUIRED: "Yêu cầu kiểm đếm lại",
  CONFIRMED: "Đã xác nhận số kiểm kê",
  POSTED: "Đã cập nhật tồn kho",
  REJECTED: "Đã hủy",
};

const STOCKTAKING_ITEM_STATUS_LABELS = {
  UNCHECKED: "Chưa kiểm",
  MATCHED: "Khớp tồn",
  DISCREPANCY: "Chờ xét chênh lệch",
  RECOUNT_REQUIRED: "Cần đếm lại",
  ADJUSTED: "Đã điều chỉnh",
};

const INVENTORY_TRANSACTION_TYPE_LABELS = {
  GOODS_RECEIPT: "Nhập hàng từ nhà cung cấp",
  POS_SALE: "Xuất bán tại POS",
  ONLINE_SALE: "Xuất bán đơn online",
  TRANSFER_OUT: "Xuất điều chuyển",
  TRANSFER_IN: "Nhập điều chuyển",
  TRANSFER_LOSS: "Ghi nhận thất lạc điều chuyển",
  TRANSFER_FOUND: "Tìm thấy hàng điều chuyển",
  TRANSFER_RETURN: "Hoàn trả hàng điều chuyển",
  CUSTOMER_RETURN_RECEIPT: "Nhập hàng khách trả",
  SUPPLIER_RETURN: "Xuất trả nhà cung cấp",
  STOCKTAKE_ADJUSTMENT: "Điều chỉnh sau kiểm kê",
  FAULTY_QUARANTINE: "Cách ly hàng lỗi",
  FAULTY_RELEASE: "Xuất hàng khỏi kho lỗi",
  WARRANTY_REPLACEMENT_OUT: "Xuất đổi máy bảo hành",
};

const INVENTORY_ALLOCATION_STATUS_LABELS = {
  CONFIRMED: "Đã giữ hàng",
  CANCELLED: "Đã hủy giữ hàng",
  CONSUMED: "Đã xuất cho đơn",
  RELEASED: "Đã hoàn trả tồn",
};

const TRANSFER_STATUS_LABELS = {
  WAITING_SOURCE_SUPERVISOR: "Chờ Supervisor chi nhánh nguồn duyệt",
  WAITING_SOURCE_WAREHOUSE: "Chờ Warehouse nguồn xác nhận xuất",
  PENDING: "Chờ chi nhánh nguồn duyệt",
  APPROVED: "Đã duyệt, chờ kho nguồn lấy hàng",
  SOURCE_WAREHOUSE_PICKING: "Kho nguồn đang lấy hàng",
  PARTIALLY_DISPATCHED: "Đã xuất một phần",
  DISPATCHED: "Đã xuất kho",
  IN_TRANSIT: "Đang vận chuyển",
  DESTINATION_RECEIVING: "Kho đích đang nhận",
  PARTIALLY_RECEIVED: "Đã nhận một phần",
  DISCREPANCY_REPORTED: "Có chênh lệch giao nhận",
  COMPLETED: "Đã hoàn tất",
  REJECTED: "Đã từ chối",
  CANCELLED: "Đã hủy",
};

const FAULTY_STATUS_LABELS = {
  PENDING: "Chờ kỹ thuật kiểm tra",
  INSPECTING: "Đang kiểm tra",
  REPAIRING: "Đang sửa chữa",
  READY_FOR_QC: "Chờ kiểm định",
  RESOLVED: "Đã xử lý",
  RETURN_TO_SUPPLIER: "Đề xuất trả nhà cung cấp",
  SCRAPPED: "Đã tiêu hủy",
};

const WORKFLOW_TYPE_LABELS = {
  RETURN: "Trả hàng",
  EXCHANGE: "Đổi hàng",
  WARRANTY: "Bảo hành",
  SHORTAGE: "Thiếu hàng",
};

export function getWorkflowStatusLabel(status) {
  const key = String(status || "").toUpperCase();
  return WORKFLOW_STATUS_LABELS[key] || status || "Chưa rõ";
}

export function getTransferStatusLabel(status) {
  const key = String(status || "").toUpperCase();
  return TRANSFER_STATUS_LABELS[key] || getWorkflowStatusLabel(status);
}

export function getStocktakingStatusLabel(status) {
  const key = String(status || "").toUpperCase();
  return STOCKTAKING_STATUS_LABELS[key] || getWorkflowStatusLabel(status);
}

export function getStocktakingItemStatusLabel(status) {
  const key = String(status || "").toUpperCase();
  return STOCKTAKING_ITEM_STATUS_LABELS[key] || getWorkflowStatusLabel(status);
}

export function getInventoryTransactionTypeLabel(type) {
  const key = String(type || "").toUpperCase();
  return INVENTORY_TRANSACTION_TYPE_LABELS[key] || type || "Chưa xác định";
}

export function getInventoryAllocationStatusLabel(status) {
  const key = String(status || "").toUpperCase();
  return INVENTORY_ALLOCATION_STATUS_LABELS[key] || getWorkflowStatusLabel(status);
}

export function getFaultyStatusLabel(status) {
  const key = String(status || "").toUpperCase();
  return FAULTY_STATUS_LABELS[key] || getWorkflowStatusLabel(status);
}

export function getWorkflowTypeLabel(type, fallback = "Hồ sơ nghiệp vụ") {
  const key = String(type || "").toUpperCase();
  return WORKFLOW_TYPE_LABELS[key] || type || fallback;
}
