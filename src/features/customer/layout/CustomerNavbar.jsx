"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import MegaMenu from "./MegaMenu";
import SearchOverlay from "./SearchOverlay";

const NAV_ITEMS = [
  { label: "Robot Hút Bụi", href: "/products/robot-hut-bui", menu: "robot" },
  { label: "Máy Hút Bụi", href: "/products/may-hut-bui-lau-nha", menu: "vacuum" },
  { label: "Bảo Hành", href: "#bao-hanh" },
  { label: "Cửa Hàng", href: "/store" },
  { label: "Giới Thiệu", href: "/gioi-thieu" },
];

export default function CustomerNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const [catalogLocked, setCatalogLocked] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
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

  const headerClassName = [
    "site-header",
    scrolled ? "site-header--scrolled" : "",
    catalogLocked ? "site-header--catalog-locked" : "",
    navHidden && !activeMenu && !searchOpen && !mobileOpen ? "site-header--hidden" : "",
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
          <img
            src="https://api.builder.io/api/v1/image/assets/TEMP/25b2304515d78037fbd1bc21cbd219d628d451bc?width=400"
            alt="Roborock Vietnam"
            className="logo-img"
            width={200}
            height={64}
          />
        </Link>

        <nav className="header-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) =>
            item.menu ? (
              <button
                key={item.label}
                type="button"
                className={`nav-link nav-link--button${activeMenu === item.menu ? " nav-link--active" : ""}`}
                aria-expanded={activeMenu === item.menu}
                aria-controls={`${item.menu}-mega-menu`}
                onMouseEnter={() => setActiveMenu(item.menu)}
                onFocus={() => setActiveMenu(item.menu)}
                onClick={() => {
                  setSearchOpen(false);
                  window.location.href = item.href;
                }}
              >
                {item.label}
              </button>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className="nav-link"
                onMouseEnter={closeMenus}
                onFocus={closeMenus}
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        <div className="header-actions">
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

      <nav className={`mobile-nav${mobileOpen ? " mobile-nav--open" : ""}`} aria-label="Mobile navigation">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="mobile-nav-link"
            onClick={() => setMobileOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <MegaMenu open={Boolean(activeMenu)} type={activeMenu ?? "robot"} onClose={closeMenus} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
