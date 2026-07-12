import { mapProduct, normalizeSearchText } from "@/features/customer/api/customerData";

export const CATEGORY_API_SLUGS = {
  "may-hut-bui-lau-nha": "may-hut-bui",
};

export const CATEGORY_ROUTE_SLUGS = {
  "may-hut-bui": "may-hut-bui-lau-nha",
};

export const CATEGORY_COLLECTION_TYPES = {
  "robot-hut-bui": "robot",
  "may-hut-bui": "vacuum",
  "may-hut-bui-lau-nha": "vacuum",
};

export const CATEGORY_LABELS = {
  "robot-hut-bui": "Tất cả Robot hút bụi",
  "may-hut-bui": "Tất cả Máy hút bụi lau nhà",
  "may-hut-bui-lau-nha": "Tất cả Máy hút bụi lau nhà",
};

export const PRODUCT_FAMILIES = [
  { key: "saros", label: "Saros Series" },
  { key: "qrevo", label: "Qrevo Series" },
  { key: "q-series", label: "Q Series" },
  { key: "s8", label: "S8 Series" },
  { key: "f25", label: "F25 Series" },
  { key: "flexi", label: "Flexi Series" },
  { key: "dyad", label: "Dyad Series" },
  { key: "h-series", label: "H Series" },
  { key: "accessories", label: "Phụ kiện" },
];

export const SORT_OPTIONS = [
  { value: "featured", label: "Bán chạy nhất" },
  { value: "price-asc", label: "Giá tăng dần" },
  { value: "price-desc", label: "Giá giảm dần" },
  { value: "name-asc", label: "Tên A-Z" },
];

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

  const colorMap = {
    black: "Đen",
    "jet black": "Đen",
    white: "Trắng",
    "off white": "Trắng kem",
    gray: "Xám",
    grey: "Xám",
    silver: "Bạc",
    gold: "Vàng",
    "rose gold": "Vàng hồng",
    blue: "Xanh dương",
    navy: "Xanh navy",
    green: "Xanh lá",
    red: "Đỏ",
    pink: "Hồng",
    purple: "Tím",
    brown: "Nâu",
    beige: "Be",
  };

  return colorMap[lookupKey] || normalizedValue;
}
export function getRouteCategorySlug(slug) {
  return CATEGORY_ROUTE_SLUGS[slug] || slug || "robot-hut-bui";
}

export function getProductSwatches(product) {
  const source = product.source || product;

  if (Array.isArray(source.variants)) {
    const variantSwatches = source.variants
      .filter((variant) => variant.colorHex)
      .map((variant) => ({
        color: variant.colorHex,
        label: normalizeColorLabel(variant.colorName || variant.name || variant.colorHex),
      }));

    if (variantSwatches.length) return variantSwatches;
  }

  if (Array.isArray(product.colors) && product.colors.length) {
    return product.colors.map((color) => ({
      color,
      label: color === "#000" ? "Đen" : color,
    }));
  }

  return [{ color: "#000", label: "Đen" }];
}

export function mapCatalogProduct(product, fallbackCategorySlug) {
  const mapped = mapProduct(product);
  const categorySlug = mapped.categorySlug || fallbackCategorySlug;
  const routeCategorySlug = getRouteCategorySlug(categorySlug);

  return {
    ...mapped,
    categorySlug,
    href: mapped.slug ? `/products/${routeCategorySlug}/${mapped.slug}` : "",
    searchText: normalizeSearchText(
      `${mapped.name || ""} ${mapped.vendor || ""} ${mapped.categoryName || ""} ${product.category?.name || ""}`,
    ),
    rawFamilyKey: resolveFamilyKey(product),
    availableVariants: getAvailableVariants(product),
    numericPrice: getProductNumericPrice(product),
    rawStatus: product.status || "ACTIVE",
  };
}

export function getProductNumericPrice(product) {
  const source = product.source || product;
  const candidatePrice =
    source.priceSale ??
    source.priceOnline ??
    source.pricePos ??
    source.basePrice ??
    source.price ??
    product.price;

  if (typeof candidatePrice === "number") return candidatePrice;

  const normalizedPrice = String(candidatePrice || "").replace(/[^\d]/g, "");
  return normalizedPrice ? Number(normalizedPrice) : 0;
}

export function getProductSku(product) {
  const source = product.source || product;
  return source.sku || product.sku || product.slug || product.id || "ROBOROCK";
}

export function getAvailableVariants(product) {
  const source = product.source || product;
  const variants = Array.isArray(source.variants) ? source.variants : [];

  return variants
    .map((variant) => normalizeColorLabel(variant.colorName))
    .filter((variant) => variant && variant !== "Tiêu chuẩn");
}

export function normalizeKey(value) {
  return normalizeSearchText(value).replace(/[^a-z0-9]+/g, "-");
}

export function isAccessoryProduct(product) {
  const haystack = normalizeSearchText(`${product.name || ""} ${product.slug || ""}`);
  return [
    "phu-kien",
    "phụ-kiện",
    "phu kien",
    "thay-the",
    "thay the",
    "loi-loc",
    "lõi-lọc",
    "choi",
    "chổi",
    "gie",
    "giẻ",
    "nuoc-lau",
    "nước-lau",
    "combo",
  ].some((token) => haystack.includes(normalizeKey(token)));
}

export function getCollectionType(categorySlug) {
  return CATEGORY_COLLECTION_TYPES[categorySlug] || "robot";
}

export function getAccessoryCollectionType(product) {
  const haystack = normalizeSearchText(`${product.name || ""} ${product.slug || ""}`);
  const normalizedCategorySlug = normalizeSearchText(product.category?.slug || product.categorySlug || "");

  if (normalizedCategorySlug === "dung-dich") return "robot";
  if (
    haystack.includes("f25") ||
    haystack.includes("flexi") ||
    haystack.includes("dyad") ||
    haystack.includes("h60") ||
    haystack.includes(" h5") ||
    haystack.endsWith("h5")
  ) {
    return "vacuum";
  }
  if (
    haystack.includes("saros") ||
    haystack.includes("qrevo") ||
    haystack.includes("s8") ||
    haystack.includes("q8") ||
    haystack.includes("q7") ||
    haystack.includes("q5") ||
    haystack.includes("q-series")
  ) {
    return "robot";
  }

  return normalizedCategorySlug === "may-hut-bui" ? "vacuum" : "robot";
}

export function belongsToCollection(product, categorySlug) {
  const collectionType = getCollectionType(categorySlug);
  const normalizedCategorySlug = normalizeSearchText(product.category?.slug || product.categorySlug || "");
  const familyKey = resolveFamilyKey(product);

  if (familyKey === "accessories") {
    return getAccessoryCollectionType(product) === collectionType;
  }

  if (collectionType === "robot") {
    return (
      normalizedCategorySlug === "robot-hut-bui" ||
      normalizedCategorySlug === "dung-dich" ||
      familyKey === "saros" ||
      familyKey === "qrevo" ||
      familyKey === "q-series" ||
      familyKey === "s8"
    );
  }

  return (
    normalizedCategorySlug === "may-hut-bui" ||
    familyKey === "f25" ||
    familyKey === "flexi" ||
    familyKey === "dyad" ||
    familyKey === "h-series"
  );
}

export function resolveFamilyKey(product) {
  if (isAccessoryProduct(product)) return "accessories";

  const haystack = normalizeSearchText(`${product.name || ""} ${product.slug || ""}`);

  if (haystack.includes("saros")) return "saros";
  if (haystack.includes("qrevo")) return "qrevo";
  if (haystack.includes("s8")) return "s8";
  if (haystack.includes("q8") || haystack.includes("q7") || haystack.includes("q5") || haystack.includes("q-series")) return "q-series";
  if (haystack.includes("f25")) return "f25";
  if (haystack.includes("flexi")) return "flexi";
  if (haystack.includes("dyad")) return "dyad";
  if (haystack.includes("h60") || haystack.includes(" h5") || haystack.endsWith("h5")) return "h-series";

  return "all";
}

export function getSubcollections(products, apiCategorySlug, trimmedQuery) {
  const counts = products.reduce((accumulator, product) => {
    accumulator.all += 1;
    if (product.rawFamilyKey && product.rawFamilyKey !== "all") {
      accumulator[product.rawFamilyKey] = (accumulator[product.rawFamilyKey] || 0) + 1;
    }
    return accumulator;
  }, { all: 0 });

  const baseLabel =
    trimmedQuery
      ? "Tất cả kết quả"
      : CATEGORY_LABELS[apiCategorySlug] || products[0]?.categoryName || "Tất cả sản phẩm";

  const groups = [
    {
      key: "all",
      slug: getRouteCategorySlug(apiCategorySlug),
      label: baseLabel,
      count: counts.all || products.length,
    },
    ...PRODUCT_FAMILIES.filter((family) => counts[family.key]).map((family) => ({
      key: family.key,
      slug: null,
      label: family.label,
      count: counts[family.key],
    })),
  ];

  return groups;
}

export function sortProducts(products, sortValue) {
  const nextProducts = [...products];

  switch (sortValue) {
    case "price-asc":
      nextProducts.sort((left, right) => left.numericPrice - right.numericPrice);
      break;
    case "price-desc":
      nextProducts.sort((left, right) => right.numericPrice - left.numericPrice);
      break;
    case "name-asc":
      nextProducts.sort((left, right) => left.name.localeCompare(right.name, "vi"));
      break;
    default:
      nextProducts.sort((left, right) => {
        const leftVariants = left.availableVariants.length;
        const rightVariants = right.availableVariants.length;
        return rightVariants - leftVariants || left.name.localeCompare(right.name, "vi");
      });
  }

  return nextProducts;
}

