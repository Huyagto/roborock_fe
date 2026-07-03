"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { customerApi } from "@/features/customer/api/customerApi";

const MENU_DATA = {
  robot: {
    id: "robot-mega-menu",
    label: "Danh muc Robot Hut Bui",
    href: "/products/robot-hut-bui",
    categorySlug: "robot-hut-bui",
  },
  vacuum: {
    id: "vacuum-mega-menu",
    label: "Danh muc May Hut Bui",
    href: "/products/may-hut-bui-lau-nha",
    categorySlug: "may-hut-bui",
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

function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return "Lien he";
  return `${new Intl.NumberFormat("vi-VN").format(number)}d`;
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

function getCategoryName(category) {
  return category.name || category.title || "";
}

function buildMenuData(type, productData, categoryData) {
  const menu = MENU_DATA[type] ?? MENU_DATA.robot;
  const products = productData.slice(0, 5).map((product) => ({
    name: product.name || product.title || "Sản phẩm",
    price: formatPrice(product.priceOnline ?? product.price ?? product.salePrice),
    image: getImage(product),
  }));

  const matchedCategories = categoryData
    .filter((category) => {
      const slug = category.slug || category.source?.slug || "";
      return slug === menu.categorySlug;
    })
    .map(getCategoryName)
    .filter(Boolean);

  return {
    products,
    series: matchedCategories.length ? matchedCategories : [type === "robot" ? "Robot Hút Bụi" : "Máy Hút Bụi"],
  };
}

export default function MegaMenu({ open, type = "robot", onClose }) {
  const shouldReduceMotion = useReducedMotion();
  const menu = MENU_DATA[type] ?? MENU_DATA.robot;
  const [series, setSeries] = useState([]);
  const [products, setProducts] = useState([]);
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
        setSeries(cached.series);
        setProducts(cached.products);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const [productData, categoryData] = await Promise.all([
          customerApi.listProducts({
            limit: 5,
            status: "ACTIVE",
            categorySlug: menu.categorySlug,
          }),
          customerApi.listCategories({ limit: 20 }),
        ]);

        if (cancelled) return;

        const nextData = buildMenuData(type, productData, categoryData);
        cacheRef.current[type] = nextData;
        setProducts(nextData.products);
        setSeries(nextData.series);
        setLoading(false);
      } catch (error) {
        console.error("Failed to load mega menu", error);
        if (!cancelled) {
          setProducts([]);
          setSeries([]);
          setLoading(false);
        }
      }
    }

    loadMenu();
    return () => {
      cancelled = true;
    };
  }, [menu.categorySlug, open, type]);

  const loadingSeries = series.length ? series : [type === "robot" ? "Robot Hút Bụi" : "Máy Hút Bụi"];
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
                {(loading ? loadingSeries : series).map((seriesName, index) => (
                  <li key={seriesName}>
                    <a
                      href={menu.href}
                      className={`mega-menu__series${index === 0 ? " mega-menu__series--active" : ""}${loading ? " mega-menu__series--loading" : ""}`}
                      onClick={onClose}
                    >
                      {seriesName}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.aside>

            <motion.div className="mega-menu__products" variants={shouldReduceMotion ? undefined : itemVariants}>
              {loading
                ? loadingCards.map((cardIndex) => (
                  <div key={`${menu.categorySlug}-loading-${cardIndex}`} className="mega-product-card mega-product-card--loading" aria-hidden="true">
                    <span className="mega-product-card__image-wrap">
                      <span className="mega-product-card__image mega-skeleton" />
                    </span>
                    <span className="mega-product-card__body">
                      <span className="mega-product-card__name mega-skeleton mega-skeleton--text" />
                      <span className="mega-product-card__price mega-skeleton mega-skeleton--price" />
                    </span>
                  </div>
                ))
                : products.map((product) => (
                  <motion.a
                    key={`${menu.categorySlug}-${product.name}`}
                    href={menu.href}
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
                      <span className="mega-product-card__name">{product.name}</span>
                      <span className="mega-product-card__price">{product.price}</span>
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
