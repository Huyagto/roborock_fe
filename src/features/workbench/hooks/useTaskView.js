"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function useTaskView(allowedViews, defaultView = "list", paramName = "view") {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const allowedViewsKey = allowedViews.join("\u001f");
  const queryString = searchParams.toString();
  const requestedView = searchParams.get(paramName);
  const resolvedDefaultView = allowedViews.includes(defaultView) ? defaultView : allowedViews[0] || defaultView;
  const urlView = allowedViews.includes(requestedView) ? requestedView : resolvedDefaultView;
  const [view, setCurrentView] = useState(urlView);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCurrentView((currentView) => (currentView === urlView ? currentView : urlView));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [urlView]);

  const setView = useCallback((nextView) => {
    const currentAllowedViews = allowedViewsKey ? allowedViewsKey.split("\u001f") : [];
    if (!currentAllowedViews.includes(nextView) || nextView === view) return;
    setCurrentView(nextView);
    const params = new URLSearchParams(queryString);
    params.set(paramName, nextView);
    const query = params.toString();
    window.history.pushState(window.history.state, "", query ? `${pathname}?${query}` : pathname);
  }, [allowedViewsKey, paramName, pathname, queryString, view]);

  return [view, setView];
}
