"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, LogOut, MessageSquareWarning, ReceiptText, ShieldCheck, ShoppingCart, UserRound } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth/components/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import { useSection } from "@/features/customer/api/customerData";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import MegaMenu from "./MegaMenu";
import SearchOverlay from "./SearchOverlay";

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
  const { items: cartItems } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [catalogLocked, setCatalogLocked] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);
  const { data: fetchedSection } = useSection(initialSection ? "" : "layout.customer-navbar", initialSection);
  const logoSection = initialSection || fetchedSection;
  const logoUrl =
    logoSection?.imageUrl ||
    logoSection?.desktopImageUrl ||
    logoSection?.heroImageUrl ||
    logoSection?.media?.find((item) => item?.role === "logo")?.url ||
    "https://roborock.com.vn/cdn/shop/files/logo.png?v=1724140218";
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const updateHeader = () => {
      const currentScrollY = window.scrollY;
      const catalog = document.querySelector("[data-product-catalog-bar]");
      const catalogTop = catalog ? catalog.getBoundingClientRect().top + currentScrollY : Number.POSITIVE_INFINITY;
      const isCatalogLocked = currentScrollY >= catalogTop - 4;
      const isGoingDown = currentScrollY > lastScrollY.current + 6;
      const isGoingUp = currentScrollY < lastScrollY.current - 6;

      setScrolled(currentScrollY > 20);
      setCatalogLocked(isCatalogLocked);
      setNavHidden((hidden) => {
        if (currentScrollY < 80) return false;
        if (isCatalogLocked) return true;
        if (isGoingDown) return true;
        if (isGoingUp) return false;
        return hidden;
      });

      if (Math.abs(currentScrollY - lastScrollY.current) > 6) {
        lastScrollY.current = currentScrollY;
      }

      ticking.current = false;
    };

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      window.requestAnimationFrame(updateHeader);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateHeader();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadUnreadNotifications() {
      if (!isAuthenticated) {
        setHasUnreadNotifications(false);
        return;
      }

      try {
        const notifications = await customerApi.listNotifications({ limit: 1, unreadOnly: true });
        if (!cancelled) {
          setHasUnreadNotifications(Number(notifications?.unreadCount || 0) > 0 || notifications?.items?.some((notification) => !notification.isRead));
        }
      } catch {
        if (!cancelled) setHasUnreadNotifications(false);
      }
    }

    loadUnreadNotifications();
    window.addEventListener("customer-notifications-changed", loadUnreadNotifications);

    return () => {
      cancelled = true;
      window.removeEventListener("customer-notifications-changed", loadUnreadNotifications);
    };
  }, [isAuthenticated]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveMenu(null);
        setSearchOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const closeMenus = () => {
    setActiveMenu(null);
  };

  const cartQuantity = useMemo(
    () => cartItems.reduce((total, item) => total + Math.max(1, Number(item.qty) || 1), 0),
    [cartItems]
  );
  const cartBadgeLabel = cartQuantity > 99 ? "99+" : String(cartQuantity);
  const accountLabel = user?.email ? `Tài khoản ${user.email}` : "Tài khoản";

  const headerClassName = [
    "site-header",
    scrolled || alwaysVisible ? "site-header--scrolled" : "",
    catalogLocked ? "site-header--catalog-locked" : "",
    !alwaysVisible && navHidden && !activeMenu && !searchOpen && !mobileOpen ? "site-header--hidden" : "",
    activeMenu ? "site-header--menu-open" : "",
    searchOpen ? "site-header--search-open" : "",
    mobileOpen ? "site-header--mobile-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={headerClassName}>
      <div className="header-inner">
        <Link href="/" className="header-logo" aria-label="Roborock Vietnam" onFocus={closeMenus}>
          {logoUrl ? (
            <Image src={logoUrl} alt={logoSection?.title || "Roborock Vietnam"} className="logo-img" width={200} height={64} priority />
          ) : (
            <span className="header-logo-text">Roborock</span>
          )}
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) =>
            item.menu === "support" ? (
              <div
                key={item.label}
                className="nav-support"
                onMouseEnter={() => setActiveMenu("support")}
                onMouseLeave={() => setActiveMenu(null)}
                onFocus={() => setActiveMenu("support")}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setActiveMenu(null);
                }}
              >
                <Link
                  className={`nav-link nav-link--button nav-support__trigger${activeMenu === "support" ? " nav-link--active" : ""}`}
                  href="/support"
                  aria-expanded={activeMenu === "support"}
                  aria-haspopup="menu"
                >
                  {item.label}<ChevronDown size={14} aria-hidden="true" />
                </Link>
                <div className={`nav-support__menu${activeMenu === "support" ? " nav-support__menu--open" : ""}`} role="menu">
                  <Link href="/support/complaint" className="nav-support__item" role="menuitem" onClick={closeMenus}>
                    <MessageSquareWarning size={18} aria-hidden="true" />
                    <span><strong>Khiếu nại</strong><small>Phản ánh đơn hàng hoặc dịch vụ</small></span>
                  </Link>
                  <Link href="/support/warranty" className="nav-support__item" role="menuitem" onClick={closeMenus}>
                    <ShieldCheck size={18} aria-hidden="true" />
                    <span><strong>Bảo hành</strong><small>Kiểm tra và tiếp nhận sản phẩm</small></span>
                  </Link>
                  <Link href="/support" className="nav-support__item" role="menuitem" onClick={closeMenus}>
                    <ReceiptText size={18} aria-hidden="true" />
                    <span><strong>Yêu cầu của tôi</strong><small>Theo dõi phiếu hỗ trợ và phiếu gửi kỹ thuật</small></span>
                  </Link>
                </div>
              </div>
            ) : item.menu ? (
              <Link
                key={item.label}
                className={`nav-link nav-link--button${activeMenu === item.menu ? " nav-link--active" : ""}`}
                href={item.href}
                aria-expanded={activeMenu === item.menu}
                aria-controls={`${item.menu}-mega-menu`}
                onMouseEnter={() => setActiveMenu(item.menu)}
                onFocus={() => setActiveMenu(item.menu)}
                onClick={() => {
                  setSearchOpen(false);
                  closeMenus();
                }}
              >
                {item.label}
              </Link>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="nav-link"
                onMouseEnter={closeMenus}
                onFocus={closeMenus}
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="header-actions">
          <Link
            href="/notifications"
            className="customer-action-btn customer-action-btn--notification"
            aria-label="Thông báo"
            onMouseEnter={closeMenus}
          >
            <Bell size={20} strokeWidth={1.7} />
            {hasUnreadNotifications ? <span className="notification-dot" aria-hidden="true" /> : null}
          </Link>

          <Link
            href="/cart"
            className="customer-action-btn"
            aria-label={cartQuantity ? `Giỏ hàng, ${cartQuantity} món` : "Giỏ hàng"}
            onMouseEnter={closeMenus}
          >
            <ShoppingCart size={20} strokeWidth={1.7} />
            {cartQuantity > 0 ? (
              <span className="cart-count-badge" aria-hidden="true">
                {cartBadgeLabel}
              </span>
            ) : null}
          </Link>

          {isAuthenticated ? (
            <div className="customer-account">
              <Link
                href="/orders"
                className={`customer-action-btn${pathname.startsWith("/orders") ? " nav-link--active" : ""}`}
                title="Đơn hàng của tôi"
                aria-label="Đơn hàng của tôi"
                aria-current={pathname.startsWith("/orders") ? "page" : undefined}
                onMouseEnter={closeMenus}
              >
                <ReceiptText size={20} strokeWidth={1.7} />
              </Link>
              <Link
                href="/profile"
                className={`customer-account-chip${pathname === "/profile" ? " nav-link--active" : ""}`}
                title={user?.email ?? "Tài khoản"}
                aria-label={accountLabel}
                aria-current={pathname === "/profile" ? "page" : undefined}
                onMouseEnter={closeMenus}
              >
                <UserRound size={16} strokeWidth={1.8} />
              </Link>
              <button
                className="customer-logout-btn"
                type="button"
                aria-label="Đăng xuất"
                onClick={logout}
              >
                <LogOut size={15} strokeWidth={1.9} />
              </button>
            </div>
          ) : (
            <Link href="/login" className="customer-login-link" onMouseEnter={closeMenus}>
              <UserRound size={16} strokeWidth={1.8} />
              <span>Đăng nhập</span>
            </Link>
          )}

          <button
            className="search-btn"
            aria-label="Tìm kiếm"
            type="button"
            onMouseEnter={closeMenus}
            onClick={() => {
              closeMenus();
              setSearchOpen((open) => !open);
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M21 21L17.364 17.364M17.364 17.364C19.0518 15.6762 20 13.387 20 11C20 8.61303 19.0518 6.32383 17.364 4.63599C15.6762 2.94816 13.387 1.99994 11 1.99994C8.61303 1.99994 6.32383 2.94816 4.63599 4.63599C2.94816 6.32383 1.99994 8.61303 1.99994 11C1.99994 13.387 2.94816 15.6762 4.63599 17.364C6.32383 19.0518 8.61303 20 11 20C13.387 20 15.6762 19.0518 17.364 17.364Z"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.5"
              />
            </svg>
          </button>

          <button
            className="mobile-menu-btn"
            aria-label="Menu"
            type="button"
            onClick={() => {
              closeMenus();
              setMobileOpen((open) => !open);
            }}
          >
            <span className={`hamburger${mobileOpen ? " hamburger--open" : ""}`} />
          </button>
        </div>
      </div>

      <button
        type="button"
        className={`support-menu-backdrop${activeMenu === "support" ? " support-menu-backdrop--open" : ""}`}
        aria-label="Đóng menu Hỗ trợ"
        aria-hidden={activeMenu !== "support"}
        tabIndex={-1}
        onClick={closeMenus}
      />

      <nav className={`mobile-nav${mobileOpen ? " mobile-nav--open" : ""}`} aria-label="Mobile navigation">
        {NAV_ITEMS.filter((item) => item.menu !== "support").map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="mobile-nav-link"
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </Link>
        ))}
        <span className="mobile-nav-heading">Hỗ trợ</span>
        <Link href="/support/complaint" className="mobile-nav-link mobile-nav-link--sub" onClick={() => setMobileOpen(false)}>Khiếu nại</Link>
        <Link href="/support" className="mobile-nav-link mobile-nav-link--sub" onClick={() => setMobileOpen(false)}>Yêu cầu của tôi</Link>
        <Link href="/support/warranty" className="mobile-nav-link mobile-nav-link--sub" onClick={() => setMobileOpen(false)}>Bảo hành</Link>
        <Link href="/cart" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
          Giỏ hàng{cartQuantity ? ` (${cartBadgeLabel})` : ""}
        </Link>
        <Link href="/notifications" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
          Thông báo
        </Link>
        {isAuthenticated ? (
          <Link href="/orders" className="mobile-nav-link" onClick={() => setMobileOpen(false)}>
            Đơn hàng của tôi
          </Link>
        ) : null}
        <Link
          href={isAuthenticated ? "/profile" : "/login"}
          className="mobile-nav-link"
          aria-current={isAuthenticated && pathname === "/profile" ? "page" : undefined}
          onClick={() => setMobileOpen(false)}
        >
          {isAuthenticated ? "Hồ sơ của tôi" : "Đăng nhập"}
        </Link>
        {isAuthenticated && (
          <button
            type="button"
            className="mobile-nav-link mobile-nav-link--button"
            onClick={() => {
              logout();
              setMobileOpen(false);
            }}
          >
            Đăng xuất
          </button>
        )}
      </nav>

      <MegaMenu
        open={["robot", "vacuum"].includes(activeMenu)}
        type={["robot", "vacuum"].includes(activeMenu) ? activeMenu : "robot"}
        onClose={closeMenus}
        initialProducts={initialMenuProducts}
      />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
