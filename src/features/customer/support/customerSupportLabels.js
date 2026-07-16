export const TICKET_STATUS_LABELS = {
  OPEN:"Mới tiếp nhận",SERVICE_REVIEWING:"Đang xử lý",ESCALATED_TO_TECH:"Đã chuyển kỹ thuật",TECH_REVIEWING:"Kỹ thuật đang kiểm tra",WAITING_CUSTOMER:"Chờ khách hàng",RESOLVED:"Đã xử lý",CLOSED:"Đã đóng",CANCELLED:"Đã hủy",
  SUBMITTED:"Đã gửi yêu cầu",APPROVED_FOR_RECEIPT:"Đã duyệt tiếp nhận",PRODUCT_RECEIVED:"Đã nhận sản phẩm",INSPECTING:"Đang kiểm tra",TECH_INSPECTING:"Kỹ thuật đang kiểm tra",REPAIRING:"Đang sửa chữa",QUALITY_CHECK:"Đang kiểm tra chất lượng",READY_FOR_HANDOVER:"Sẵn sàng bàn giao",READY_TO_RETURN:"Sẵn sàng hoàn trả",COMPLETED:"Hoàn tất",REJECTED:"Đã từ chối",WARRANTY_REJECTED:"Từ chối bảo hành",WAITING_FOR_PRODUCT:"Chờ nhận sản phẩm",WAITING_CUSTOMER_SUPPLIER_CONFIRMATION:"Chờ khách hàng xác nhận",SENT_TO_SUPPLIER:"Đã gửi nhà cung cấp",
};
export const TICKET_TYPE_LABELS = { GENERAL:"Hỗ trợ chung",ORDER_SUPPORT:"Hỗ trợ đơn hàng",PRODUCT_FAULT:"Sản phẩm gặp lỗi",WARRANTY:"Bảo hành",FEEDBACK:"Góp ý",COMPLAINT:"Khiếu nại",RETURN:"Trả hàng",EXCHANGE:"Đổi hàng" };
export const WARRANTY_STATUS_LABELS = { ACTIVE:"Còn bảo hành",EXPIRED:"Hết hạn bảo hành",UNKNOWN:"Chưa xác định" };
export const statusLabel = (value) => TICKET_STATUS_LABELS[value] || "Đang cập nhật";
export const typeLabel = (value) => TICKET_TYPE_LABELS[value] || "Hỗ trợ";
export const warrantyLabel = (value) => WARRANTY_STATUS_LABELS[value] || "Chưa xác định";
