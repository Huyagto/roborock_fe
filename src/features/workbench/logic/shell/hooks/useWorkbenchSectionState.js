import { useCallback, useEffect, useRef, useState } from "react";

function replaceWorkbenchUrl(pathname, params) {
  const query = params.toString();
  const nextUrl = query ? `${pathname}?${query}` : pathname;
  window.history.replaceState(window.history.state, "", nextUrl);
}

export default function useWorkbenchSectionState({ items, pathname, searchParams, setError, setMessage }) {
  const [activeId, setActiveId] = useState(items[0]?.id || "empty");
  const previousVisibleItemIdsRef = useRef(items.map((item) => item.id));
  const sectionQueryString = searchParams.toString();
  const rawRequestedSection = searchParams.get("section") || "";
  const requestedView = searchParams.get("view") || "";
  const redirectsExternalRepairs = rawRequestedSection === "notifications"
    && requestedView === "externalRepairs"
    && items.some((item) => item.id === "repairs");
  const requestedSection = redirectsExternalRepairs ? "repairs" : rawRequestedSection;

  useEffect(() => {
    if (!redirectsExternalRepairs) return;
    const nextParams = new URLSearchParams(sectionQueryString);
    nextParams.set("section", "repairs");
    replaceWorkbenchUrl(pathname, nextParams);
  }, [pathname, redirectsExternalRepairs, sectionQueryString]);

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
    if (!requestedSection || !items.some((item) => item.id === requestedSection)) return undefined;

    const timer = window.setTimeout(() => {
      setActiveId((currentActiveId) => (
        currentActiveId === requestedSection ? currentActiveId : requestedSection
      ));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [items, requestedSection]);

  useEffect(() => {
    if (!items.some((item) => item.id === activeId)) return;
    const currentSection = searchParams.get("section") || "";
    if (currentSection === activeId || (currentSection && items.some((item) => item.id === currentSection))) return;
    const nextParams = new URLSearchParams(sectionQueryString);
    nextParams.set("section", activeId);
    replaceWorkbenchUrl(pathname, nextParams);
  }, [activeId, items, pathname, searchParams, sectionQueryString]);

  const selectSection = useCallback((nextId) => {
    if (!nextId || nextId === activeId) return;
    setActiveId(nextId);
    if (!items.some((item) => item.id === nextId)) return;
    const nextParams = new URLSearchParams(sectionQueryString);
    nextParams.set("section", nextId);
    nextParams.delete("view");
    nextParams.delete("subview");
    nextParams.delete("domain");
    replaceWorkbenchUrl(pathname, nextParams);
  }, [activeId, items, pathname, sectionQueryString]);

  return { activeId, selectSection, setActiveId };
}
