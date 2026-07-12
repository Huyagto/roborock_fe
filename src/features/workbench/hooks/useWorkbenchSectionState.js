import { useCallback, useEffect, useRef, useState } from "react";

const PRODUCT_MANAGER_PATH = "/admin/product-manager";

export default function useWorkbenchSectionState({ items, pathname, router, searchParams, setError, setMessage }) {
  const [activeId, setActiveId] = useState(items[0]?.id || "empty");
  const previousVisibleItemIdsRef = useRef(items.map((item) => item.id));
  const sectionQueryString = searchParams.toString();
  const requestedSection = searchParams.get("section") || "";

  useEffect(() => {
    if (!items.length) return undefined;
    const previousIds = previousVisibleItemIdsRef.current;
    const currentIds = items.map((item) => item.id);
    const lostActiveSection = previousIds.includes(activeId) && !currentIds.includes(activeId);
    previousVisibleItemIdsRef.current = currentIds;
    if (!previousIds.length || !lostActiveSection) return undefined;

    const nextItem = items[0];
    if (!nextItem || nextItem.id === activeId) return undefined;
    const timer = window.setTimeout(() => {
      setError("");
      setMessage(nextItem.id === "empty"
        ? "Quyền truy cập vừa thay đổi. Hiện tại bạn không còn chức năng nào khả dụng trên workbench."
        : `Quyền truy cập vừa thay đổi. Hệ thống đã chuyển bạn sang "${nextItem.label}".`);
      setActiveId(nextItem.id);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeId, items, setError, setMessage]);

  useEffect(() => {
    if (!pathname.startsWith(PRODUCT_MANAGER_PATH)) return undefined;
    if (!requestedSection || !items.some((item) => item.id === requestedSection) || requestedSection === activeId) return undefined;
    const timer = window.setTimeout(() => setActiveId(requestedSection), 0);
    return () => window.clearTimeout(timer);
  }, [activeId, items, pathname, requestedSection]);

  useEffect(() => {
    if (!pathname.startsWith(PRODUCT_MANAGER_PATH) || !items.some((item) => item.id === activeId)) return;
    const currentSection = searchParams.get("section") || "";
    if (currentSection === activeId || (currentSection && items.some((item) => item.id === currentSection))) return;
    const nextParams = new URLSearchParams(sectionQueryString);
    nextParams.set("section", activeId);
    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  }, [activeId, items, pathname, router, searchParams, sectionQueryString]);

  const selectSection = useCallback((nextId) => {
    if (!nextId || nextId === activeId) return;
    setActiveId(nextId);
    if (!pathname.startsWith(PRODUCT_MANAGER_PATH) || !items.some((item) => item.id === nextId)) return;
    const nextParams = new URLSearchParams(sectionQueryString);
    nextParams.set("section", nextId);
    router.replace(`${pathname}?${nextParams.toString()}`, { scroll: false });
  }, [activeId, items, pathname, router, sectionQueryString]);

  return { activeId, selectSection, setActiveId };
}
