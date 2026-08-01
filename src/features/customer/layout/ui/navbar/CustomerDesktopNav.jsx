import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";

const SUPPORT_ITEMS = [
  { label: "Bảo hành", href: "/support/warranty" },
  // { label: "Tra cứu bảo hành", href: "/support/warranty-check" },
  { label: "Khiếu nại", href: "/support/complaint" },
  { label: "Yêu cầu hỗ trợ của tôi", href: "/support" },
];

export default function CustomerDesktopNav({ items, activeMenu, onMenuChange, onClose }) {
  const shouldReduceMotion = useReducedMotion();
  const supportOpen = activeMenu === "support";

  return <nav className="header-nav" aria-label="Main navigation">{items.map((item) => {
    if (item.menu === "support") return <div
      key={item.label}
      className="nav-support"
      onMouseEnter={() => onMenuChange("support")}
      onMouseLeave={onClose}
      onFocus={() => onMenuChange("support")}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onClose(); }}
    >
      <Link
        prefetch={false}
        className={`nav-link nav-link--button nav-support__trigger${supportOpen ? " nav-link--active" : ""}`}
        href="/support"
        aria-expanded={supportOpen}
        aria-haspopup="menu"
        aria-controls="support-navigation-menu"
      >
        {item.label}
        <ChevronDown size={14} aria-hidden="true" />
      </Link>
      <AnimatePresence initial={false}>
        {supportOpen ? <motion.ul
          id="support-navigation-menu"
          className="nav-support__menu"
          role="menu"
          aria-label="Danh mục hỗ trợ"
          initial={shouldReduceMotion ? { x: "-50%", opacity: 0 } : { x: "-50%", opacity: 0, y: -14, scaleY: 0.94 }}
          animate={{ x: "-50%", opacity: 1, y: 0, scaleY: 1 }}
          exit={shouldReduceMotion ? { x: "-50%", opacity: 0 } : { x: "-50%", opacity: 0, y: -8, scaleY: 0.96 }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {SUPPORT_ITEMS.map((supportItem, index) => <motion.li
            key={supportItem.href}
            role="none"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.2, delay: shouldReduceMotion ? 0 : 0.045 + index * 0.032, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link prefetch={false} href={supportItem.href} className="nav-support__item" role="menuitem" onClick={onClose}>
              {supportItem.label}
            </Link>
          </motion.li>)}
        </motion.ul> : null}
      </AnimatePresence>
    </div>;
    if (item.menu) return <Link prefetch={false} key={item.label} className={`nav-link nav-link--button${activeMenu === item.menu ? " nav-link--active" : ""}`} href={item.href} aria-expanded={activeMenu === item.menu} aria-controls={`${item.menu}-mega-menu`} onMouseEnter={() => onMenuChange(item.menu)} onFocus={() => onMenuChange(item.menu)} onClick={onClose}>{item.label}</Link>;
    return <Link prefetch={false} key={item.label} href={item.href} className="nav-link" onMouseEnter={onClose} onFocus={onClose}>{item.label}</Link>;
  })}</nav>;
}
