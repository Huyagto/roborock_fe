const COLOR_LABEL_MAP = new Map([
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

export function normalizeSpecItem(item) {
  if (!item) return null;

  if (typeof item === "string") {
    const [label, ...detailParts] = item.split(":");
    const detail = detailParts.join(":").trim();
    return label?.trim() ? { label: label.trim(), detail } : null;
  }

  if (typeof item === "object") {
    const label = String(item.label || item.name || item.key || "").trim();
    const detail = String(item.detail || item.value || item.description || "").trim();
    return label ? { label, detail } : null;
  }

  return null;
}

export function normalizeDisplayText(value) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function normalizeColorLabel(value) {
  const normalizedValue = String(value || "").trim();
  if (!normalizedValue || normalizedValue === "Default Title") {
    return "Tiêu chuẩn";
  }

  const lookupKey = normalizedValue
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  return COLOR_LABEL_MAP.get(lookupKey) || normalizedValue;
}

export function getVariantLabel(variant) {
  if (!variant?.colorName || variant.colorName === "Default Title") {
    return "Tiêu chuẩn";
  }

  return variant.colorName;
}

export function buildFeatureStory(image, feature, productName) {
  const fallbackTitle = `${productName} nổi bật`;
  const rawFeature = String(feature || "").trim();

  if (!rawFeature) {
    return {
      image,
      title: fallbackTitle,
      description: `Khám phá thêm các góc nhìn và trải nghiệm sử dụng thực tế của ${productName}.`,
    };
  }

  const [titlePart, ...detailParts] = rawFeature.split(":");
  const hasDetail = detailParts.length > 0;
  const title = titlePart?.trim() || fallbackTitle;
  const description = hasDetail ? detailParts.join(":").trim() : rawFeature;

  return {
    image,
    title,
    description,
  };
}

