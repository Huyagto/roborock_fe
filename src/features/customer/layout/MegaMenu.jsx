"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { customerApi } from "@/features/customer/api/customerApi";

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

const MENU_DATA = {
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

const panelVariants = {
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

const itemVariants = {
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

function dedupeById(items) {
  return items.filter((item, index, list) => list.findIndex((entry) => entry.id === item.id) === index);
}

function buildMenuData(type, allProducts) {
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

export default function MegaMenu({ open, type = "robot", onClose, initialProducts = null }) {
  const shouldReduceMotion = useReducedMotion();
  const menu = MENU_DATA[type] ?? MENU_DATA.robot;
  const [groups, setGroups] = useState([]);
  const [activeGroupKey, setActiveGroupKey] = useState("all");
  const [loading, setLoading] = useState(false);
  const cacheRef = useRef({});
  const variants = shouldReduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : panelVariants;

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    async function loadMenu() {
      const cached = cacheRef.current[type];
      if (cached) {
        setGroups(cached.groups);
        setActiveGroupKey(cached.activeKey);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const allProducts =
          initialProducts ||
          (await customerApi.listProducts({
            limit: 100,
            status: "ACTIVE",
          }));

        if (cancelled) return;

        const nextData = buildMenuData(type, allProducts);
        cacheRef.current[type] = nextData;
        setGroups(nextData.groups);
        setActiveGroupKey(nextData.activeKey);
        setLoading(false);
      } catch (error) {
        console.error("Failed to load mega menu", error);
        if (!cancelled) {
          setGroups([]);
          setActiveGroupKey("all");
          setLoading(false);
        }
      }
    }

    loadMenu();
    return () => {
      cancelled = true;
    };
  }, [initialProducts, open, type]);

  const visibleGroups = groups.length
    ? groups
    : [{ key: "all", label: menu.allLabel, products: [] }];
  const activeGroup =
    visibleGroups.find((group) => group.key === activeGroupKey) ||
    visibleGroups[0] || { key: "all", label: menu.allLabel, products: [] };
  const loadingCards = Array.from({ length: 4 }, (_, index) => index);

  return (
    <AnimatePresence mode="wait">
      {open && (
        <motion.div
          id={menu.id}
          className={`mega-menu${loading ? " mega-menu--loading" : ""}`}
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={variants}
          role="region"
          aria-label={menu.label}
          onMouseLeave={onClose}
        >
          <div className="mega-menu__inner">
            <motion.aside className="mega-menu__sidebar" variants={shouldReduceMotion ? undefined : itemVariants}>
              <p className="mega-menu__label">Khám phá</p>
              <ul className="mega-menu__series-list">
                {visibleGroups.map((group) => (
                  <li key={group.key}>
                    <a
                      href={menu.href}
                      className={`mega-menu__series${group.key === activeGroup.key ? " mega-menu__series--active" : ""}${loading ? " mega-menu__series--loading" : ""}`}
                      onMouseEnter={() => setActiveGroupKey(group.key)}
                      onFocus={() => setActiveGroupKey(group.key)}
                      onClick={onClose}
                    >
                      {group.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.aside>

            <motion.div className="mega-menu__products" variants={shouldReduceMotion ? undefined : itemVariants}>
              {loading
                ? loadingCards.map((cardIndex) => (
                    <div
                      key={`${menu.categorySlug}-loading-${cardIndex}`}
                      className="mega-product-card mega-product-card--loading"
                      aria-hidden="true"
                    >
                      <span className="mega-product-card__image-wrap">
                        <span className="mega-product-card__image mega-skeleton" />
                      </span>
                      <span className="mega-product-card__body">
                        <span className="mega-product-card__name mega-skeleton mega-skeleton--text" />
                        <span className="mega-product-card__price mega-skeleton mega-skeleton--price" />
                      </span>
                    </div>
                  ))
                : dedupeById(activeGroup.products).map((product) => (
                    <motion.a
                      key={product.id}
                      href={product.href}
                      className="mega-product-card"
                      variants={shouldReduceMotion ? undefined : itemVariants}
                      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                      onClick={onClose}
                    >
                      <span className="mega-product-card__image-wrap">
                        {product.image ? (
                          <img
                            className="mega-product-card__image"
                            src={product.image}
                            alt={product.name}
                            width={360}
                            height={360}
                          />
                        ) : null}
                      </span>
                      <span className="mega-product-card__body">
                        <span className="mega-product-card__name" title={product.name}>{product.name}</span>
                        <span className="mega-product-card__price">{product.price}</span>
                        {product.swatches.length ? (
                          <span className="mega-product-card__variants">
                            <span className="mega-product-card__swatches" aria-hidden="true">
                              {product.swatches.map((swatch) => (
                                <span
                                  key={`${product.id}-${swatch.label}`}
                                  className="mega-product-card__swatch"
                                  style={{ backgroundColor: swatch.color }}
                                />
                              ))}
                            </span>
                            <span className="mega-product-card__variant-text">{product.variantSummary}</span>
                          </span>
                        ) : null}
                      </span>
                    </motion.a>
                  ))}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

