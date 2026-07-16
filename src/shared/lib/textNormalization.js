export function normalizeVietnameseText(value) {
  if (!value || typeof value !== "string") return value;
  if (!/(Ã.|Â.|Ä.|Å.|Æ.|á»|áº|â€|â€“|â€”|�)/.test(value)) return value;

  try {
    const bytes = Uint8Array.from(value, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    return decoded || value;
  } catch {
    return value;
  }
}

function repairKnownVietnameseText(value) {
  if (!value || typeof value !== "string") return value;

  return value
    .replace(/\?\?n online/gi, "Đơn online")
    .replace(/\?ang giao/gi, "đang giao")
    .replace(/Warehouse \?\? xu\?t h\?ng t\?i/gi, "Warehouse đã xuất hàng tại")
    .replace(/v\? b\?n giao cho shipper/gi, "và bàn giao cho shipper")
    .replace(/POS order #(\d+) \?\? xu\?t h\?ng/gi, "POS order #$1 đã xuất hàng")
    .replace(/Warehouse \?\? x\?c nh\?n xu\?t h\?ng cho \?\?n POS t\?i/gi, "Warehouse đã xác nhận xuất hàng cho đơn POS tại")
    .replace(/Warehouse \?\? x\?c nh\?n/gi, "Warehouse đã xác nhận")
    .replace(/POS c\? th\? b\?n giao cho kh\?ch/gi, "POS có thể bàn giao cho khách")
    .replaceAll("Chi Nhánh B?n Ngh?", "Chi Nhánh Bến Nghé")
    .replaceAll("Chi Nhánh T?n H?ng", "Chi Nhánh Tân Hưng")
    .replaceAll("Chi Nh?nh B?n Ngh?", "Chi Nhánh Bến Nghé")
    .replaceAll("Chi Nh?nh T?n H?ng", "Chi Nhánh Tân Hưng")
    .replaceAll("Kho Chi Nhánh B?n Ngh?", "Kho Chi Nhánh Bến Nghé")
    .replaceAll("Kho Chi Nhánh T?n H?ng", "Kho Chi Nhánh Tân Hưng")
    .replaceAll("Kho Chi Nh?nh B?n Ngh?", "Kho Chi Nhánh Bến Nghé")
    .replaceAll("Kho Chi Nh?nh T?n H?ng", "Kho Chi Nhánh Tân Hưng")
    .replaceAll("B?n Ngh?", "Bến Nghé")
    .replaceAll("T?n H?ng", "Tân Hưng");
}

export function normalizeWorkbenchData(value) {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeWorkbenchData(item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, normalizeWorkbenchData(item)]),
    );
  }

  return repairKnownVietnameseText(normalizeVietnameseText(value));
}
