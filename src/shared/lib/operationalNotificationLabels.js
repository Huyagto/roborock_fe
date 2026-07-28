function getRequesterLabel(value) {
  const name = String(value || "").trim();
  return !name || /^(warehouse|warehouse staff)$/i.test(name)
    ? "Nhân viên kho"
    : name;
}

export function translateOperationalNotificationText(value) {
  const text = String(value || "");
  let match = /^Procurement request #(\d+) rejected$/i.exec(text);
  if (match) return `Yêu cầu nhập hàng #${match[1]} đã bị từ chối`;

  match = /^Procurement approved by supervisor #(\d+)$/i.exec(text);
  if (match) return `Yêu cầu nhập hàng #${match[1]} đã được quản lý chi nhánh duyệt`;

  match = /^Procurement needs BOD approval #(\d+)$/i.exec(text);
  if (match) return `Yêu cầu nhập hàng #${match[1]} cần Ban điều hành phê duyệt`;

  match = /^Procurement approved #(\d+)$/i.exec(text);
  if (match) return `Yêu cầu nhập hàng #${match[1]} đã được phê duyệt`;

  match = /^Procurement request #(\d+)$/i.exec(text);
  if (match) return `Yêu cầu nhập hàng #${match[1]}`;

  match = /^(.+?) requested stock for (.+?)\. Supervisor approval is required\.$/i.exec(text);
  if (match) {
    return `${getRequesterLabel(match[1])} đã gửi yêu cầu nhập hàng cho ${match[2]}. Cần quản lý chi nhánh phê duyệt.`;
  }

  match = /^(.+?) needs Ops review for stock replenishment\.$/i.exec(text);
  if (match) return `${match[1]} cần bộ phận Vận hành xem xét yêu cầu bổ sung hàng.`;

  match = /^Ops sent procurement request from (.+?) to BOD\.$/i.exec(text);
  if (match) return `Bộ phận Vận hành đã trình yêu cầu nhập hàng của ${match[1]} lên Ban điều hành.`;

  if (text === "BOD approved supplier import. Warehouse can complete receipt when goods arrive.") {
    return "Ban điều hành đã duyệt nhập hàng từ nhà cung cấp. Kho có thể hoàn tất nhận hàng khi hàng đến.";
  }

  return text;
}
