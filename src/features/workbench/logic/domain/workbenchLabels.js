const labelOf = (map, value, fallback) =>
  map[String(value || "").toUpperCase()] || value || fallback;

export const getTicketTypeLabel = (value) =>
  labelOf(
    {
      GENERAL: "Yêu cầu chung",
      ORDER_SUPPORT: "Hỗ trợ đơn",
      PRODUCT_FAULT: "Lỗi sản phẩm",
      WARRANTY: "Bảo hành",
      FEEDBACK: "Phản hồi",
      COMPLAINT: "Khiếu nại",
      RETURN: "Trả hàng",
      EXCHANGE: "Đổi mới",
    },
    value,
    "Yêu cầu",
  );

export const getTechClassificationLabel = (value) =>
  labelOf(
    {
      USER_ERROR: "Lỗi người dùng",
      TECHNICAL_ERROR: "Lỗi kỹ thuật",
      MANUFACTURER_ERROR: "Lỗi nhà sản xuất",
    },
    value,
    "Chưa phân loại",
  );

export const getTechRecommendationLabel = (value) =>
  labelOf(
    {
      REPAIR: "Sửa",
      REPLACE: "Đổi",
      SEND_VENDOR: "Gửi NCC",
      WARRANTY_REJECTED: "Từ chối bảo hành",
    },
    value,
    "Chưa đề xuất",
  );

export const getUserStatusLabel = (value) =>
  labelOf(
    {
      ACTIVE: "Đang làm việc",
      INACTIVE: "Tạm ngưng",
      BANNED: "Đã khóa",
    },
    value,
    "Chưa rõ",
  );
