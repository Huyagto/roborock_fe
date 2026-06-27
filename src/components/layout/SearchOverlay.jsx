"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

const QUICK_LINKS = [
  { label: "Mua Ở Đâu", href: "#cua-hang" },
  { label: "So Sánh Robot Hút Bụi", href: "#robot-hut-bui" },
  { label: "So Sánh Máy Hút Bụi", href: "#may-hut-bui" },
  { label: "Tra Cứu Bảo Hành", href: "#bao-hanh" },
  { label: "FAQs", href: "#bao-hanh" },
];

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } },
};

const panelVariants = {
  hidden: {
    opacity: 0,
    x: 44,
    scale: 0.985,
    borderTopLeftRadius: 84,
  },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    borderTopLeftRadius: 56,
    transition: {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    x: 36,
    scale: 0.99,
    transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function SearchOverlay({ open, onClose }) {
  const inputRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 180);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const panelMotion = shouldReduceMotion
    ? {
        hidden: { opacity: 0 },
        visible: { opacity: 1 },
        exit: { opacity: 0 },
      }
    : panelVariants;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="search-overlay"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={overlayVariants}
          role="dialog"
          aria-modal="true"
          aria-labelledby="search-overlay-title"
        >
          <motion.button
            className="search-overlay__backdrop"
            type="button"
            aria-label="Đóng tìm kiếm"
            onClick={onClose}
            tabIndex={-1}
          />

          <motion.div className="search-panel" variants={panelMotion}>
            <div className="search-panel__header">
              <motion.h2 id="search-overlay-title" className="search-panel__title" variants={itemVariants}>
                Tìm kiếm
              </motion.h2>
              <motion.button
                className="search-panel__close"
                type="button"
                aria-label="Đóng tìm kiếm"
                onClick={onClose}
                variants={itemVariants}
                whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              >
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
                </svg>
              </motion.button>
            </div>

            <motion.div className="search-panel__body" variants={itemVariants}>
              <label className="search-panel__field">
                <span className="sr-only">Tìm kiếm sản phẩm</span>
                <input
                  ref={inputRef}
                  type="text"
                  role="searchbox"
                  className="search-panel__input"
                  placeholder="Roborock"
                  autoComplete="off"
                />
              </label>

              <nav className="search-panel__quick-links" aria-label="Liên kết tìm kiếm nhanh">
                {QUICK_LINKS.map((link) => (
                  <motion.a
                    key={link.label}
                    href={link.href}
                    className="search-panel__quick-link"
                    variants={itemVariants}
                    whileHover={shouldReduceMotion ? undefined : { x: 7 }}
                    onClick={onClose}
                  >
                    {link.label}
                  </motion.a>
                ))}
              </nav>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
