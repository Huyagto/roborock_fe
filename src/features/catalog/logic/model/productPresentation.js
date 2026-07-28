const COLOR_LABELS = new Map([
  ["black", "Đen"],
  ["jet black", "Đen"],
  ["white", "Trắng"],
  ["off white", "Trắng kem"],
  ["gray", "Xám"],
  ["grey", "Xám"],
  ["silver", "Bạc"],
  ["gold", "Vàng"],
  ["rose gold", "Vàng hồng"],
  ["blue", "Xanh dương"],
  ["navy", "Xanh navy"],
  ["green", "Xanh lá"],
  ["red", "Đỏ"],
  ["pink", "Hồng"],
  ["purple", "Tím"],
  ["brown", "Nâu"],
  ["beige", "Be"],
]);

export function normalizeColorLabel(value) {
  const normalizedValue = String(value || "").trim();
  if (!normalizedValue || normalizedValue === "Default Title") return "Tiêu chuẩn";

  const lookupKey = normalizedValue
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  return COLOR_LABELS.get(lookupKey) || normalizedValue;
}
