"use client";

import { useCallback } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function useTaskView(allowedViews, defaultView = "list") {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedView = searchParams.get("view");
  const view = allowedViews.includes(requestedView) ? requestedView : defaultView;

  const setView = useCallback((nextView) => {
    if (!allowedViews.includes(nextView) || nextView === view) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", nextView);
    const query = params.toString();
    window.history.pushState(window.history.state, "", query ? `${pathname}?${query}` : pathname);
  }, [allowedViews, pathname, searchParams, view]);

  return [view, setView];
}
