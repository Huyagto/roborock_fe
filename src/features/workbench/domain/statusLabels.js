export function getPosOrderStatusLabel(status) {
  switch (String(status || "").toUpperCase()) {
    case "PAID":
      return "Đã thanh toán - chờ warehouse lấy hàng";
    case "COMPLETED":
      return "Đã lấy hàng";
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
    case "CANCELLED":
      return "Đã hủy";
    default:
      return status || "Chưa rõ";
  }
}

export function getWarehousePickRequestStatusLabel(item) {
  if (item?.type === "pos") {
    return item?.status === "COMPLETED"
      ? "Đã lấy hàng"
      : "Chờ xác nhận lấy hàng";
  }

  return getOnlineOrderStatusLabel(item?.status);
}
