"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function useTaskView(allowedViews, defaultView = "list") {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedView = searchParams.get("view");
  const view = allowedViews.includes(requestedView) ? requestedView : defaultView;

  const setView = useCallback((nextView) => {
    if (!allowedViews.includes(nextView) || nextView === view) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("view", nextView);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }, [allowedViews, pathname, router, searchParams, view]);

  return [view, setView];
}
