"use client";

import { useMemo, useState } from "react";
import {
  filterRevenueOrdersByBranch,
  getReportRevenueSourceOrders,
} from "@/features/workbench/sections/reports/model/analyticsSelectors";
import { buildRevenuePeriodRows } from "@/features/workbench/sections/reports/model/revenueSelectors";
import { filterOrdersByRange, REVENUE_PAGE_SIZE, summarizeRevenue } from "../revenue/revenue.utils";

export default function useRevenueReport({ active, branchId, groupBy, range, posOrders, onlineOrders }) {
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    if (!active) return [];
    const sourceOrders = getReportRevenueSourceOrders({ posOrders, onlineOrders });
    const branchOrders = filterRevenueOrdersByBranch(sourceOrders, branchId);
    return buildRevenuePeriodRows(filterOrdersByRange(branchOrders, range), groupBy);
  }, [active, branchId, groupBy, onlineOrders, posOrders, range]);

  const summary = useMemo(() => summarizeRevenue(rows), [rows]);
  const totalPages = Math.max(1, Math.ceil(rows.length / REVENUE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(
    () => rows.slice((safePage - 1) * REVENUE_PAGE_SIZE, safePage * REVENUE_PAGE_SIZE),
    [rows, safePage],
  );

  function resetPage() {
    setPage(1);
  }

  return {
    rows,
    pagedRows,
    summary,
    page: safePage,
    pageSize: REVENUE_PAGE_SIZE,
    totalPages,
    setPage,
    resetPage,
  };
}
