"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Bell, ShoppingCart } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/ui/AuthContext";
import { getUserRoleValue } from "@/features/auth/logic/domain/roleAccess";
import { useSection } from "@/features/content/logic/hooks/useContentData";
import { useCart } from "@/features/cart/logic/hooks/useCart";
import CustomerDesktopNav from "./CustomerDesktopNav";
import CustomerMobileNav from "./CustomerMobileNav";
import CustomerAccountActions from "./CustomerAccountActions";
import { useNavbarVisibility, useUnreadNotifications } from "../../logic/navbar/useCustomerNavbarState";

const MegaMenu = dynamic(() => import("./mega-menu/MegaMenu"), { ssr: false });
const SearchOverlay = dynamic(() => import("./SearchOverlay"), { ssr: false });

const NAV_ITEMS = [
  { label: "Robot Hút Bụi", href: "/products/robot-hut-bui", menu: "robot" },
  { label: "Máy Hút Bụi", href: "/products/may-hut-bui-lau-nha", menu: "vacuum" },
  { label: "Hỗ Trợ", href: "/support", menu: "support" },
  { label: "Cửa Hàng", href: "/store" },
  { label: "Giới Thiệu", href: "/introduce" },
];

export default function CustomerNavbar({ initialSection = null, initialMenuProducts = null, alwaysVisible = false }) {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const hasCustomerSession = isAuthenticated && getUserRoleValue(user) === "CUSTOMER";
  const { items: cartItems } = useCart();
  const { scrolled, navHidden, catalogLocked } = useNavbarVisibility();
  const hasUnreadNotifications = useUnreadNotifications(hasCustomerSession);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const { data: fetchedSection } = useSection(initialSection ? "" : "layout.customer-navbar", initialSection);
  const logoSection = initialSection || fetchedSection;
  const logoUrl = logoSection?.imageUrl || logoSection?.desktopImageUrl || logoSection?.heroImageUrl || logoSection?.media?.find((item) => item?.role === "logo")?.url || "https://roborock.com.vn/cdn/shop/files/logo.png?v=1724140218";

  useEffect(() => {
    const closeOnEscape = (event) => { if (event.key === "Escape") { setActiveMenu(null); setSearchOpen(false); } };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const cartQuantity = useMemo(() => cartItems.reduce((total, item) => total + Math.max(1, Number(item.qty) || 1), 0), [cartItems]);
  const cartBadgeLabel = cartQuantity > 99 ? "99+" : String(cartQuantity);
  const closeMenus = () => setActiveMenu(null);
  const headerClassName = ["site-header", scrolled || alwaysVisible ? "site-header--scrolled" : "", catalogLocked ? "site-header--catalog-locked" : "", !alwaysVisible && navHidden && !activeMenu && !searchOpen && !mobileOpen ? "site-header--hidden" : "", activeMenu ? "site-header--menu-open" : "", searchOpen ? "site-header--search-open" : "", mobileOpen ? "site-header--mobile-open" : ""].filter(Boolean).join(" ");

  return <header className={headerClassName}>
    <div className="header-inner">
      <Link prefetch={false} href="/" className="header-logo" aria-label="Roborock Vietnam" onFocus={closeMenus}>{logoUrl ? <Image src={logoUrl} alt={logoSection?.title || "Roborock Vietnam"} className="logo-img" width={200} height={64} priority /> : <span className="header-logo-text">Roborock</span>}</Link>
      <CustomerDesktopNav items={NAV_ITEMS} activeMenu={activeMenu} onMenuChange={setActiveMenu} onClose={closeMenus} />
      <div className="header-actions">
        <Link prefetch={false} href="/notifications" className="customer-action-btn customer-action-btn--notification" aria-label="Thông báo" onMouseEnter={closeMenus}><Bell size={20} strokeWidth={1.7} />{hasUnreadNotifications ? <span className="notification-dot" aria-hidden="true" /> : null}</Link>
        <Link prefetch={false} href="/cart" className="customer-action-btn" aria-label={cartQuantity ? `Giỏ hàng, ${cartQuantity} món` : "Giỏ hàng"} onMouseEnter={closeMenus}><ShoppingCart size={20} strokeWidth={1.7} />{cartQuantity > 0 ? <span className="cart-count-badge" aria-hidden="true">{cartBadgeLabel}</span> : null}</Link>
        <CustomerAccountActions authenticated={hasCustomerSession} pathname={pathname} user={hasCustomerSession ? user : null} onCloseMenus={closeMenus} onLogout={logout} />
        <button className="search-btn" aria-label="Tìm kiếm" type="button" onMouseEnter={closeMenus} onClick={() => { closeMenus(); setSearchOpen((open) => !open); }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21 21L17.364 17.364M17.364 17.364C19.0518 15.6762 20 13.387 20 11C20 8.61303 19.0518 6.32383 17.364 4.63599C15.6762 2.94816 13.387 1.99994 11 1.99994C8.61303 1.99994 6.32383 2.94816 4.63599 4.63599C2.94816 6.32383 1.99994 8.61303 1.99994 11C1.99994 13.387 2.94816 15.6762 4.63599 17.364C6.32383 19.0518 8.61303 20 11 20C13.387 20 15.6762 19.0518 17.364 17.364Z" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" /></svg></button>
        <button className="mobile-menu-btn" aria-label="Menu" type="button" onClick={() => { closeMenus(); setMobileOpen((open) => !open); }}><span className={`hamburger${mobileOpen ? " hamburger--open" : ""}`} /></button>
      </div>
    </div>
    <button type="button" className={`support-menu-backdrop${activeMenu === "support" ? " support-menu-backdrop--open" : ""}`} aria-label="Đóng menu Hỗ trợ" aria-hidden={activeMenu !== "support"} tabIndex={-1} onClick={closeMenus} />
    <CustomerMobileNav open={mobileOpen} items={NAV_ITEMS} authenticated={hasCustomerSession} pathname={pathname} cartBadgeLabel={cartBadgeLabel} cartQuantity={cartQuantity} onClose={() => setMobileOpen(false)} onLogout={() => { logout(); setMobileOpen(false); }} />
    <MegaMenu open={["robot", "vacuum"].includes(activeMenu)} type={["robot", "vacuum"].includes(activeMenu) ? activeMenu : "robot"} onClose={closeMenus} initialProducts={initialMenuProducts} />
    <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
  </header>;
}
