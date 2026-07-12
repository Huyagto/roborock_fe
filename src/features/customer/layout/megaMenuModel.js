const CATEGORY_ROUTE_SLUGS = {
  "may-hut-bui": "may-hut-bui-lau-nha",
};

const KNOWN_FAMILIES = [
  { token: "qrevo", label: "Qrevo", type: "robot" },
  { token: "saros", label: "Saros", type: "robot" },
  { token: "s8", label: "S8", type: "robot" },
  { token: "q8", label: "Q8", type: "robot" },
  { token: "q7", label: "Q7", type: "robot" },
  { token: "q5", label: "Q5", type: "robot" },
  { token: "dyad", label: "Dyad", type: "vacuum" },
  { token: "flexi", label: "Flexi", type: "vacuum" },
  { token: "f25", label: "F25", type: "vacuum" },
  { token: "h60", label: "H60", type: "vacuum" },
  { token: "h5", label: "H5", type: "vacuum" },
];

const ACCESSORY_KEYWORDS = [
  "phu kien",
  "phụ kiện",
  "thay the",
  "thay thế",
  "loi loc",
  "lõi lọc",
  "choi",
  "chổi",
  "gie",
  "giẻ",
  "nuoc lau",
  "nước lau",
  "binh dung",
  "bình đựng",
  "combo",
];

export const MENU_DATA = {
  robot: {
    id: "robot-mega-menu",
    label: "Danh mục Robot Hút Bụi",
    href: "/products/robot-hut-bui",
    categorySlug: "robot-hut-bui",
    allLabel: "Robot Hút Bụi",
    accessoryLabel: "Phụ kiện",
  },
  vacuum: {
    id: "vacuum-mega-menu",
    label: "Danh mục Máy Hút Bụi",
    href: "/products/may-hut-bui-lau-nha",
    categorySlug: "may-hut-bui",
    allLabel: "Máy Hút Bụi",
    accessoryLabel: "Phụ kiện",
  },
};

export const panelVariants = {
  hidden: { opacity: 0, y: -14, clipPath: "inset(0 0 100% 0)" },
  visible: {
    opacity: 1,
    y: 0,
    clipPath: "inset(0 0 0% 0)",
    transition: {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.045,
      delayChildren: 0.08,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    clipPath: "inset(0 0 100% 0)",
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
  },
};

export const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
  },
};

function normalizeText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function normalizeColorLabel(value) {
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
function slugify(value) {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return "Liên hệ";
  return `${new Intl.NumberFormat("vi-VN").format(number)}đ`;
}

function getImage(product) {
  const galleryImage =
    product.images?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.imageUrl ||
    product.images?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.url ||
    product.productImages?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.imageUrl ||
    product.productImages?.find((image) => (image.role || "").toUpperCase() !== "THUMBNAIL")?.url;

  return (
    galleryImage ||
    product.primaryImage ||
    product.imageUrl ||
    product.thumbnailUrl ||
    product.thumbnail ||
    product.images?.find((image) => image.isPrimary)?.url ||
    product.images?.[0]?.url ||
    product.productImages?.find((image) => image.isPrimary)?.url ||
    product.productImages?.[0]?.url ||
    ""
  );
}

function getCategoryRouteSlug(categorySlug) {
  return CATEGORY_ROUTE_SLUGS[categorySlug] || categorySlug || "robot-hut-bui";
}

function getProductHref(product) {
  const categorySlug = getCategoryRouteSlug(product.category?.slug || product.categorySlug || "");
  const slug = product.slug || slugify(product.name || product.title || product.id);
  return `/products/${categorySlug}/${slug}`;
}

function getVariantSwatches(product) {
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const swatches = variants
    .filter((variant) => variant?.colorHex)
    .slice(0, 4)
    .map((variant) => ({
      color: variant.colorHex,
      label: normalizeColorLabel(variant.colorName),
    }));

  const labels = variants
    .map((variant) =>
      variant?.colorName && variant.colorName !== "Default Title" ? normalizeColorLabel(variant.colorName) : null,
    )
    .filter(Boolean);

  return { swatches, labels };
}

function getFamilyMatches(product) {
  const haystack = normalizeText(`${product.name || ""} ${product.slug || ""}`);
  return KNOWN_FAMILIES.filter((family) => haystack.includes(family.token));
}

function isAccessoryProduct(product) {
  const target = `${product.name || ""} ${product.slug || ""}`;
  const normalized = normalizeText(target);
  return ACCESSORY_KEYWORDS.some((keyword) => normalized.includes(normalizeText(keyword)));
}

function belongsToMenuType(product, type) {
  const categorySlug = normalizeText(product.category?.slug || product.categorySlug || "");
  const families = getFamilyMatches(product);
  const hasFamily = families.some((family) => family.type === type);

  if (type === "robot") {
    return categorySlug === "robot-hut-bui" || hasFamily;
  }

  return categorySlug === "may-hut-bui" || hasFamily;
}

function scoreAccessory(product, tokens) {
  const haystack = normalizeText(`${product.name || ""} ${product.slug || ""}`);
  return tokens.reduce((score, token) => (haystack.includes(token) ? score + 1 : score), 0);
}

function mapFeaturedProduct(product) {
  const { swatches, labels } = getVariantSwatches(product);

  return {
    id: product.id || product.slug || product.name,
    name: product.name || product.title || "Sản phẩm",
    price: formatPrice(product.priceOnline ?? product.price ?? product.salePrice),
    image: getImage(product),
    href: getProductHref(product),
    swatches,
    variantSummary: labels.length ? labels.join(" • ") : "Một phiên bản",
  };
}

export function dedupeById(items) {
  const seenIds = new Set();

  return items.filter((item) => {
    if (seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  });
}

export function buildMenuData(type, allProducts) {
  const menu = MENU_DATA[type] ?? MENU_DATA.robot;
  const relevantProducts = allProducts.filter((product) => belongsToMenuType(product, type));
  const primaryProducts = relevantProducts.filter((product) => !isAccessoryProduct(product));
  const accessoryProducts = allProducts.filter((product) => isAccessoryProduct(product));
  const familyUniverse = KNOWN_FAMILIES.filter((family) => family.type === type);

  const allFeatured = primaryProducts
    .slice()
    .sort((left, right) => {
      const leftVariants = Array.isArray(left.variants) ? left.variants.length : 0;
      const rightVariants = Array.isArray(right.variants) ? right.variants.length : 0;
      return rightVariants - leftVariants;
    })
    .slice(0, 4)
    .map(mapFeaturedProduct);

  const familyGroups = familyUniverse
    .map((family) => {
      const familyProducts = primaryProducts.filter((product) =>
        getFamilyMatches(product).some((match) => match.token === family.token),
      );

      if (!familyProducts.length) return null;

      return {
        key: family.token,
        label: family.label,
        products: familyProducts.slice(0, 4).map(mapFeaturedProduct),
      };
    })
    .filter(Boolean);

  const familyTokens = familyGroups.map((group) => group.key);
  const allAccessories = accessoryProducts
    .filter((product) => {
      if (type === "robot" && normalizeText(product.category?.slug) === "dung-dich") return true;
      return scoreAccessory(product, familyTokens) > 0 || belongsToMenuType(product, type);
    })
    .sort((left, right) => scoreAccessory(right, familyTokens) - scoreAccessory(left, familyTokens))
    .slice(0, 8)
    .map(mapFeaturedProduct);

  const groups = [
    {
      key: "all",
      label: menu.allLabel,
      products: allFeatured,
    },
    ...familyGroups,
    {
      key: "accessories",
      label: menu.accessoryLabel,
      products: allAccessories,
    },
  ];

  return {
    groups,
    activeKey: groups[0]?.key || "all",
  };
}
