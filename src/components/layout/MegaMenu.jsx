"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const MENU_DATA = {
  robot: {
    id: "robot-mega-menu",
    label: "Danh mục Robot Hút Bụi",
    href: "/products/robot-hut-bui",
    series: [
      "Saros Series",
      "Qrevo Curv Series",
      "Qrevo Edge Series",
      "Qrevo Series",
      "Q Series",
      "Phụ kiện",
    ],
    products: [
      {
        name: "Saros 20 (Cấp xả nước tự động)",
        price: "32.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/e8f9881b47d728eb8c2ccef84dd6894c890e7810?width=720",
      },
      {
        name: "Saros 20 Sonic",
        price: "35.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/d2e03f3c7acfff215900dacb8f12b647d766d045?width=720",
      },
      {
        name: "Saros 20",
        price: "32.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/9e5b3a8401ab1561c21acce4a3f77b261966ff51?width=720",
      },
      {
        name: "Saros 10R",
        price: "35.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/21aece0866d66cbaab9386daf1b6ffbf16e101e1?width=720",
      },
      {
        name: "Saros 10",
        price: "29.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/caab7dd0b04564be05d418848ce20c61eb35c8fe?width=720",
      },
    ],
  },
  vacuum: {
    id: "vacuum-mega-menu",
    label: "Danh mục Máy Hút Bụi",
    href: "/products/may-hut-bui-lau-nha",
    series: [
      "F25 Series",
      "Flexi Series",
      "Dyad Series",
      "H Series",
      "Phụ kiện máy hút bụi",
    ],
    products: [
      {
        name: "Roborock F25 ACE Combo",
        price: "17.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/e8f9881b47d728eb8c2ccef84dd6894c890e7810?width=720",
      },
      {
        name: "Roborock F25 ACE",
        price: "13.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/d2e03f3c7acfff215900dacb8f12b647d766d045?width=720",
      },
      {
        name: "Roborock F25 RT",
        price: "9.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/9e5b3a8401ab1561c21acce4a3f77b261966ff51?width=720",
      },
      {
        name: "Roborock Dyad Pro Combo",
        price: "12.990.000đ",
        image: "https://api.builder.io/api/v1/image/assets/TEMP/21aece0866d66cbaab9386daf1b6ffbf16e101e1?width=720",
      },
    ],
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

export default function MegaMenu({ open, type = "robot", onClose }) {
  const shouldReduceMotion = useReducedMotion();
  const menu = MENU_DATA[type] ?? MENU_DATA.robot;
  const variants = shouldReduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : panelVariants;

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
                {menu.series.map((series, index) => (
                  <li key={series}>
                    <a
                      href={menu.href}
                      className={`mega-menu__series${index === 0 ? " mega-menu__series--active" : ""}`}
                      onClick={onClose}
                    >
                      {series}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.aside>

            <motion.div className="mega-menu__products" variants={shouldReduceMotion ? undefined : itemVariants}>
              {menu.products.map((product) => (
                <motion.a
                  key={product.name}
                  href={menu.href}
                  className="mega-product-card"
                  variants={shouldReduceMotion ? undefined : itemVariants}
                  whileHover={shouldReduceMotion ? undefined : { y: -4 }}
                  onClick={onClose}
                >
                  <span className="mega-product-card__image-wrap">
                    <img
                      className="mega-product-card__image"
                      src={product.image}
                      alt={product.name}
                      width={360}
                      height={360}
                    />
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
