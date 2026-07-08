function normalizeAdminPart(value = "") {
  return String(value)
    .trim()
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0111/g, "d");
}

function startsWithAnyPrefix(value, prefixes) {
  const normalized = normalizeAdminPart(value);
  return prefixes.some((prefix) => normalized.startsWith(prefix));
}

function isWardLike(value) {
  return startsWithAnyPrefix(value, ["phuong ", "xa ", "thi tran ", "dac khu "]);
}

function isDistrictLike(value) {
  return startsWithAnyPrefix(value, ["quan ", "huyen ", "thi xa ", "thanh pho ", "tp "]);
}

export function splitVietnameseAddress(address = "") {
  const parts = String(address)
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length < 3) {
    return { street: String(address || "").trim(), wardName: "", districtName: "", provinceName: "" };
  }

  if (parts.length === 3) {
    return {
      street: parts[0],
      wardName: parts[1],
      districtName: "",
      provinceName: parts[2],
    };
  }

  const provinceName = parts.at(-1) || "";
  const localParts = parts.slice(0, -1);
  const trailingPart = localParts.at(-1) || "";
  const previousPart = localParts.at(-2) || "";

  if (isDistrictLike(trailingPart)) {
    return {
      street: localParts.slice(0, -2).join(", ") || localParts[0] || "",
      wardName: isWardLike(previousPart) ? previousPart : "",
      districtName: trailingPart,
      provinceName,
    };
  }

  if (isWardLike(trailingPart)) {
    return {
      street: localParts.slice(0, -1).join(", "),
      wardName: trailingPart,
      districtName: "",
      provinceName,
    };
  }

  return {
    street: localParts.slice(0, -2).join(", ") || localParts[0] || "",
    wardName: previousPart,
    districtName: trailingPart,
    provinceName,
  };
}
