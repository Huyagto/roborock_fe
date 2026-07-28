"use client";

import { useEffect, useRef, useState } from "react";
import { listNotifications } from "@/features/notifications/logic/api/notificationsGateway";

export function useNavbarVisibility() {
  const [state, setState] = useState({ scrolled: false, navHidden: false, catalogLocked: false });
  const lastScrollY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const updateHeader = () => {
      const currentScrollY = window.scrollY;
      const catalog = document.querySelector("[data-product-catalog-bar]");
      const catalogTop = catalog ? catalog.getBoundingClientRect().top + currentScrollY : Number.POSITIVE_INFINITY;
      const catalogLocked = currentScrollY >= catalogTop - 4;
      const isGoingDown = currentScrollY > lastScrollY.current + 6;
      const isGoingUp = currentScrollY < lastScrollY.current - 6;
      setState((current) => ({
        scrolled: currentScrollY > 20,
        catalogLocked,
        navHidden: currentScrollY < 80 ? false : catalogLocked || isGoingDown ? true : isGoingUp ? false : current.navHidden,
      }));
      if (Math.abs(currentScrollY - lastScrollY.current) > 6) lastScrollY.current = currentScrollY;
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

  return state;
}

export function useUnreadNotifications(isAuthenticated) {
  const [hasUnread, setHasUnread] = useState(false);
  useEffect(() => {
    let cancelled = false;
    async function refresh() {
      if (!isAuthenticated) {
        if (!cancelled) setHasUnread(false);
        return;
      }
      try {
        const result = await listNotifications({ limit: 1, unreadOnly: true });
        if (!cancelled) setHasUnread(Number(result?.unreadCount || 0) > 0 || result?.items?.some((item) => !item.isRead));
      } catch {
        if (!cancelled) setHasUnread(false);
      }
    }
    void refresh();
    window.addEventListener("customer-notifications-changed", refresh);
    return () => { cancelled = true; window.removeEventListener("customer-notifications-changed", refresh); };
  }, [isAuthenticated]);
  return hasUnread;
}
