"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { searchFormSchema } from "@/features/customer/shared/customerUiSchemas";

const QUICK_LINKS = [
  { label: "Mua \u1ede \u0110\u00e2u", href: "/store" },
  { label: "So S\u00e1nh Robot H\u00fat B\u1ee5i", href: "/products/robot-hut-bui#product-grid" },
  { label: "So S\u00e1nh M\u00e1y H\u00fat B\u1ee5i", href: "/products/may-hut-bui-lau-nha#product-grid" },
  { label: "Tra C\u1ee9u B\u1ea3o H\u00e0nh", href: "/#bao-hanh" },
  { label: "FAQs", href: "/#bao-hanh" },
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
  const router = useRouter();
  const [portalRoot] = useState(() => (typeof document === "undefined" ? null : document.body));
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

  const handleSubmit = (event) => {
    event.preventDefault();

    const result = searchFormSchema.safeParse({ query: inputRef.current?.value });

    if (!result.success) {
      inputRef.current?.setCustomValidity(result.error.issues[0]?.message || "Từ khóa không hợp lệ.");
      inputRef.current?.reportValidity();
      inputRef.current?.focus();
      return;
    }

    inputRef.current?.setCustomValidity("");

    onClose();
    router.push(`/products?search=${encodeURIComponent(result.data.query)}`);
  };

  if (!portalRoot) {
    return null;
  }

  return createPortal(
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
            aria-label={"\u0110\u00f3ng t\u00ecm ki\u1ebfm"}
            onClick={onClose}
            tabIndex={-1}
          />

          <motion.div className="search-panel" variants={panelMotion}>
            <div className="search-panel__header">
              <motion.h2 id="search-overlay-title" className="search-panel__title" variants={itemVariants}>
                {"T\u00ecm ki\u1ebfm"}
              </motion.h2>
              <motion.button
                className="search-panel__close"
                type="button"
                aria-label={"\u0110\u00f3ng t\u00ecm ki\u1ebfm"}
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
              <form className="search-panel__form" role="search" onSubmit={handleSubmit}>
                <div className="search-panel__field">
                  <label className="sr-only" htmlFor="site-search-input">
                    {"T\u00ecm ki\u1ebfm s\u1ea3n ph\u1ea9m"}
                  </label>
                  <input
                    id="site-search-input"
                    ref={inputRef}
                    type="search"
                    role="searchbox"
                    className="search-panel__input"
                    placeholder="Roborock"
                    autoComplete="off"
                  />
                  <button
                    className="search-panel__submit"
                    type="submit"
                    aria-label={"T\u00ecm ki\u1ebfm s\u1ea3n ph\u1ea9m"}
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeWidth="1.7"
                      />
                    </svg>
                  </button>
                </div>
              </form>

              <nav
                className="search-panel__quick-links"
                aria-label={"Li\u00ean k\u1ebft t\u00ecm ki\u1ebfm nhanh"}
              >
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
    </AnimatePresence>,
    portalRoot
  );
}
