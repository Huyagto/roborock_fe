"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DEFAULT_REPORT, VALID_REPORTS } from "../reportConfig";
import { DEFAULT_GROUP_BY, DEFAULT_RANGE, GROUP_BY_OPTIONS, RANGE_OPTIONS } from "../revenue/revenue.utils.js";

function validValue(value, options, fallback) {
  return options.some((option) => option.value === value) ? value : fallback;
}

export default function useReportQueryState() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const state = useMemo(() => {
    const legacyReport = searchParams.get("reportTab") === "summary" ? "overview" : searchParams.get("reportTab");
    return {
      report: validValue(searchParams.get("report") || legacyReport, VALID_REPORTS.map((value) => ({ value })), DEFAULT_REPORT),
      branchId: searchParams.get("branchId") || "",
      groupBy: validValue(searchParams.get("groupBy") || searchParams.get("period"), GROUP_BY_OPTIONS, DEFAULT_GROUP_BY),
      range: validValue(searchParams.get("range"), RANGE_OPTIONS, DEFAULT_RANGE),
    };
  }, [searchParams]);

  const updateQuery = useCallback((updates, { replace = false } = {}) => {
    const params = new URLSearchParams(queryString);
    const nextState = { ...state, ...updates };

    params.set("report", nextState.report);
    if (nextState.branchId) params.set("branchId", nextState.branchId);
    else params.delete("branchId");
    params.set("groupBy", nextState.groupBy);
    params.set("range", nextState.range);
    params.delete("reportTab");
    params.delete("period");

    const href = `${pathname}?${params.toString()}`;
    if (replace) router.replace(href, { scroll: false });
    else router.push(href, { scroll: false });
  }, [pathname, queryString, router, state]);

  return { ...state, updateQuery };
}
