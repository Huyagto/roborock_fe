"use client";

import { useCallback, useMemo, useState } from "react";
import ReportFilterBar from "./ReportFilterBar";
import ReportHeader from "./ReportHeader";
import ReportTabs from "./ReportTabs";
import SendReportDrawer from "./SendReportDrawer";
import OverviewReport from "./overview/OverviewReport";
import RevenueReport from "./revenue/RevenueReport";
import useReportQueryState from "../logic/hooks/useReportQueryState";
import useRevenueReport from "../logic/hooks/useRevenueReport";
import { REPORT_TYPES } from "../logic/reportConfig";
import { exportRevenueCsv, RANGE_OPTIONS } from "../logic/revenue/revenue.utils.js";
import styles from "../styles/ReportCenter.module.css";

export default function ReportCenter({
  overview,
  MetricGrid,
  PaginationControls,
  money,
  branches = [],
  posOrders,
  onlineOrders,
  branchReportNote,
  setBranchReportNote,
  submitBranchReport,
  loading = false,
  error = "",
}) {
  const { report, branchId, groupBy, range, updateQuery } = useReportQueryState();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const branchOptions = useMemo(
    () => (Array.isArray(branches) ? branches : [])
      .filter((branch) => branch?.id)
      .sort((left, right) => String(left.name || "").localeCompare(String(right.name || ""), "vi")),
    [branches],
  );
  const selectedBranchId = branchOptions.some((branch) => String(branch.id) === String(branchId)) ? branchId : "";
  const revenue = useRevenueReport({ active: report === "revenue", branchId: selectedBranchId, groupBy, range, posOrders, onlineOrders });
  const activeReport = REPORT_TYPES.find((item) => item.id === report) || REPORT_TYPES[0];
  const rangeLabel = RANGE_OPTIONS.find((option) => option.value === range)?.label || "Phạm vi hiện tại";
  const canSendReport = typeof submitBranchReport === "function" && typeof setBranchReportNote === "function";

  const pagination = useMemo(() => ({
    page: revenue.page,
    pageSize: revenue.pageSize,
    totalItems: revenue.rows.length,
    totalPages: revenue.totalPages,
    setPage: revenue.setPage,
  }), [revenue.page, revenue.pageSize, revenue.rows.length, revenue.setPage, revenue.totalPages]);

  const changeReport = useCallback((nextReport) => {
    updateQuery({ report: nextReport });
  }, [updateQuery]);

  function changeRevenueFilter(updates) {
    revenue.resetPage();
    updateQuery(updates);
  }

  return (
    <section className={styles.reportCenter}>
      <ReportHeader
        canExport={report === "revenue" && revenue.rows.length > 0 && !loading}
        canSend={canSendReport}
        onExport={() => exportRevenueCsv(revenue.rows, money, groupBy)}
        onSend={() => setDrawerOpen(true)}
      />
      <ReportTabs activeReport={report} onChange={changeReport} />

      {report === "revenue" ? (
        <ReportFilterBar
          branches={branchOptions}
          branchId={selectedBranchId}
          groupBy={groupBy}
          range={range}
          onBranchChange={(nextBranchId) => changeRevenueFilter({ branchId: nextBranchId })}
          onGroupByChange={(nextGroupBy) => changeRevenueFilter({ groupBy: nextGroupBy })}
          onRangeChange={(nextRange) => changeRevenueFilter({ range: nextRange })}
        />
      ) : null}

      {report === "overview" ? <OverviewReport overview={overview} MetricGrid={MetricGrid} loading={loading} error={error} /> : null}
      {report === "revenue" ? (
        <RevenueReport
          rows={revenue.rows}
          pagedRows={revenue.pagedRows}
          summary={revenue.summary}
          money={money}
          loading={loading}
          error={error}
          pagination={pagination}
          PaginationControls={PaginationControls}
        />
      ) : null}

      {drawerOpen && canSendReport ? (
        <SendReportDrawer
          note={branchReportNote}
          setNote={setBranchReportNote}
          reportLabel={activeReport.label}
          rangeLabel={report === "revenue" ? rangeLabel : "Toàn bộ dữ liệu hiện có"}
          recipientLabel="Operations Manager"
          onSubmit={submitBranchReport}
          onClose={() => setDrawerOpen(false)}
        />
      ) : null}
    </section>
  );
}
