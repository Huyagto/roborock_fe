"use client";

import { useEffect, useRef, useState } from "react";
import MegaMenu from "./MegaMenu";

const NAV_ITEMS = [
  { label: "Robot Hút Bụi", href: "#robot-hut-bui", menu: "robot" },
  { label: "Máy Hút Bụi", href: "#may-hut-bui", menu: "vacuum" },
  { label: "Bảo Hành", href: "#bao-hanh" },
  { label: "Cửa Hàng", href: "#cua-hang" },
  { label: "Giới Thiệu", href: "#gioi-thieu" },
  { label: "Tin Tức", href: "#tin-tuc" },
];

export default function CustomerNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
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

  return (
    <header className={`site-header${scrolled ? " site-header--scrolled" : ""}${activeMenu ? " site-header--menu-open" : ""}`}>
      <div className="header-inner">
        <a href="/" className="header-logo" aria-label="Roborock Vietnam" onFocus={closeMenus}>
          <img
            src="https://api.builder.io/api/v1/image/assets/TEMP/25b2304515d78037fbd1bc21cbd219d628d451bc?width=400"
            alt="Roborock Vietnam"
            className="logo-img"
            width={200}
            height={64}
          />
        </a>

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
                  setActiveMenu((menu) => (menu === item.menu ? null : item.menu));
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

      <div className={`search-bar${searchOpen ? " search-bar--open" : ""}`}>
        <input
          type="search"
          placeholder="Tìm kiếm sản phẩm..."
          className="search-input"
          ref={searchInputRef}
        />
        <button
          className="search-close"
          onClick={() => setSearchOpen(false)}
          aria-label="Đóng tìm kiếm"
          type="button"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          </svg>
        </button>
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
    </header>
  );
}
