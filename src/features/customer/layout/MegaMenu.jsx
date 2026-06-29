"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { customerApi } from "@/features/customer/api/customerApi";

const MENU_DATA = {
  robot: {
    id: "robot-mega-menu",
    label: "Danh mục Robot Hút Bụi",
    href: "/products/robot-hut-bui",
  },
  vacuum: {
    id: "vacuum-mega-menu",
    label: "Danh mục Máy Hút Bụi",
    href: "/products/may-hut-bui-lau-nha",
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
  if (!Number.isFinite(number) || number <= 0) return "Liên hệ";
  return `${new Intl.NumberFormat("vi-VN").format(number)}đ`;
}

function getImage(product) {
  return (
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

export default function MegaMenu({ open, type = "robot", onClose }) {
  const shouldReduceMotion = useReducedMotion();
  const menu = MENU_DATA[type] ?? MENU_DATA.robot;
  const [series, setSeries] = useState([]);
  const [products, setProducts] = useState([]);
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
      try {
        const [productData, categoryData] = await Promise.all([
          customerApi.listProducts({ limit: 5 }),
          customerApi.listCategories({ limit: 8 }),
        ]);

        if (!cancelled) {
          setProducts(
            productData.slice(0, 5).map((product) => ({
              name: product.name || product.title || "Sản phẩm",
              price: formatPrice(product.priceOnline ?? product.price ?? product.salePrice),
              image: getImage(product),
            }))
          );
          setSeries(categoryData.map((category) => category.name || category.title).filter(Boolean).slice(0, 8));
        }
      } catch (error) {
        console.error("Failed to load mega menu", error);
        if (!cancelled) {
          setProducts([]);
          setSeries([]);
        }
      }
    }

    loadMenu();
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <AnimatePresence mode="wait">
      {open && (
        <motion.div
          key={menu.id}
          id={menu.id}
          className="mega-menu"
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
                {series.map((seriesName, index) => (
                  <li key={seriesName}>
                    <a
                      href={menu.href}
                      className={`mega-menu__series${index === 0 ? " mega-menu__series--active" : ""}`}
                      onClick={onClose}
                    >
                      {seriesName}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.aside>

            <motion.div className="mega-menu__products" variants={shouldReduceMotion ? undefined : itemVariants}>
              {products.map((product) => (
                <motion.a
                  key={product.name}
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
