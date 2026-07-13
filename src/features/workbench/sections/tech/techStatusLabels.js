const STATUS_LABELS = {
  OPEN: "Mới tiếp nhận",
  SERVICE_REVIEWING: "Dịch vụ đang xem xét",
  WAITING_CUSTOMER: "Chờ khách hàng",
  ESCALATED_TO_TECH: "Chờ kỹ thuật tiếp nhận",
  TECH_REVIEWING: "Kỹ thuật đang xử lý",
  PENDING: "Chờ xử lý",
  REPAIRING: "Đang sửa chữa",
  WARRANTY: "Gửi bảo hành nhà cung cấp",
  DISPOSAL: "Chờ tiêu hủy",
  DESTROYED: "Đã tiêu hủy",
  RESOLVED: "Đã hoàn tất",
  DRAFT: "Bản nháp",
  IN_PROGRESS: "Đang thực hiện",
  COMPLETED: "Đã hoàn thành",
  ESCALATED: "Đã chuyển cấp",
};

export function getTechStatusLabel(status) {
  return STATUS_LABELS[String(status || "").toUpperCase()] || status || "Chưa xác định";
}

const TECH_FAULTY_TRANSITIONS = {
  PENDING: ["PENDING", "REPAIRING", "WARRANTY"],
  REPAIRING: ["REPAIRING", "WARRANTY", "RESOLVED"],
  WARRANTY: ["WARRANTY"],
  RESOLVED: ["RESOLVED"],
  DISPOSAL: ["DISPOSAL"],
  DESTROYED: ["DESTROYED"],
};

export function getTechFaultyStatusOptions(currentStatus) {
  return TECH_FAULTY_TRANSITIONS[String(currentStatus || "PENDING").toUpperCase()] || [currentStatus].filter(Boolean);
}
