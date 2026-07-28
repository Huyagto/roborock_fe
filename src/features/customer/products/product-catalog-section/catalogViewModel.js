import { mapProduct } from "@/features/customer/products/model/productMappers";
import { normalizeSearchText } from "@/features/customer/products/model/productMappingPrimitives";
import { normalizeColorLabel } from "@/features/customer/products/model/productPresentation";

export { normalizeColorLabel } from "@/features/customer/products/model/productPresentation";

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

const GROUP_KEY_ALIASES = {
  q5: "q-series",
  q7: "q-series",
  q8: "q-series",
  h5: "h-series",
  h60: "h-series",
};

const PRODUCT_GROUP_KEYS = new Set(["all", ...PRODUCT_FAMILIES.map((family) => family.key)]);

export function normalizeProductGroup(value) {
  const key = String(value || "all").trim().toLowerCase();
  const normalizedKey = GROUP_KEY_ALIASES[key] || key;
  return PRODUCT_GROUP_KEYS.has(normalizedKey) ? normalizedKey : "all";
}

export const SORT_OPTIONS = [
  { value: "featured", label: "Bán chạy nhất" },
  { value: "price-asc", label: "Giá tăng dần" },
  { value: "price-desc", label: "Giá giảm dần" },
  { value: "name-asc", label: "Tên A-Z" },
];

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
      `${mapped.name || ""} ${getProductSku(product)} ${mapped.slug || ""} ${mapped.vendor || ""} ${mapped.categoryName || ""} ${product.category?.name || ""} ${product.shortDescription || ""} ${(product.variants || []).map((variant) => variant.name || "").join(" ")}`,
    ),
    rawFamilyKey: resolveFamilyKey(product),
    availableVariants: getAvailableVariants(product),
    numericPrice: getProductNumericPrice(product),
    rawStatus: product.status || "ACTIVE",
    displayOrder: Number(product.sortOrder ?? 0),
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
  const normalizedCategorySlug = normalizeSearchText(product.category?.slug || product.categorySlug || "");
  if (["phu-kien", "dung-dich"].includes(normalizedCategorySlug)) return true;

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
  const normalizedCategorySlug = normalizeSearchText(product.category?.slug || product.categorySlug || "");
  const apiCategorySlug = CATEGORY_API_SLUGS[categorySlug] || categorySlug;

  return normalizedCategorySlug === normalizeSearchText(apiCategorySlug);
}

export function belongsToCatalogUniverse(product, categorySlug) {
  if (belongsToCollection(product, categorySlug)) return true;
  if (!isAccessoryProduct(product)) return false;

  return getAccessoryCollectionType(product) === getCollectionType(categorySlug);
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

export function getSubcollections(products, apiCategorySlug, trimmedQuery, collectionScoped = true) {
  const counts = products.reduce((accumulator, product) => {
    if (!collectionScoped || belongsToCollection(product, apiCategorySlug)) accumulator.all += 1;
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
        const orderDifference = right.displayOrder - left.displayOrder;
        if (orderDifference !== 0) return orderDifference;

        return left.name.localeCompare(right.name, "vi");
      });
  }

  return nextProducts;
}
