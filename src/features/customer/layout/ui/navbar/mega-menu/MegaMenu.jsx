"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { listProducts } from "@/features/catalog/logic/api/catalogGateway";
import MegaMenuProductGrid from "./MegaMenuProductGrid";
import { MENU_DATA } from "../../../logic/navbar/mega-menu/megaMenuConfig";
import { buildMenuData, dedupeById, getMenuGroupHref } from "../../../logic/navbar/mega-menu/megaMenuModel";
import { itemVariants, panelVariants } from "../../../logic/navbar/mega-menu/megaMenuMotion";

export default function MegaMenu({ open, type = "robot", onClose, initialProducts = null }) {
  const shouldReduceMotion = useReducedMotion();
  const menu = MENU_DATA[type] ?? MENU_DATA.robot;
  const [groups, setGroups] = useState([]);
  const [activeGroupKey, setActiveGroupKey] = useState("all");
  const [loading, setLoading] = useState(true);
  const [loadedType, setLoadedType] = useState("");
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
        setLoadedType(type);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const allProducts =
          initialProducts ||
          (await listProducts({
            limit: 100,
            status: "ACTIVE",
          }));

        if (cancelled) return;

        const nextData = buildMenuData(type, allProducts);
        cacheRef.current[type] = nextData;
        setGroups(nextData.groups);
        setActiveGroupKey(nextData.activeKey);
        setLoadedType(type);
        setLoading(false);
      } catch (error) {
        console.error("Failed to load mega menu", error);
        if (!cancelled) {
          setGroups([]);
          setActiveGroupKey("all");
          setLoadedType(type);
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
  const menuLoading = loading || (open && loadedType !== type);
  const loadingCards = Array.from({ length: 4 }, (_, index) => index);

  return (
    <AnimatePresence mode="wait">
      {open && (
        <motion.div
          id={menu.id}
          className={`mega-menu${menuLoading ? " mega-menu--loading" : ""}`}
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
                      href={getMenuGroupHref(menu.href, group.key)}
                      className={`mega-menu__series${group.key === activeGroup.key ? " mega-menu__series--active" : ""}${menuLoading ? " mega-menu__series--loading" : ""}`}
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
              {menuLoading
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
                : (
                    <MegaMenuProductGrid
                      key={`${activeGroup.key}:${activeGroup.products.map((product) => product.id).join(",")}`}
                      products={dedupeById(activeGroup.products)}
                      itemVariants={itemVariants}
                      reduceMotion={shouldReduceMotion}
                      onClick={onClose}
                    />
                  )}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

