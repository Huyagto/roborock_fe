"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { customerApi } from "@/features/customer/api/customerApi";
import { MENU_DATA, buildMenuData, itemVariants, panelVariants } from "./megaMenuModel";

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
                          <Image
                            className="mega-product-card__image"
                            src={product.image}
                            alt={product.name}
                            width={360}
                            height={360}
                            sizes="(max-width: 768px) 60vw, 360px"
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

