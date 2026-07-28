import ReportsWorkspace from "@/features/workbench/sections/reports/ReportsWorkspace";

function buildRevenueSummary(rows) {
  return rows.reduce(
    (summary, row) => ({
      posRevenue: summary.posRevenue + Number(row.posRevenue || 0),
      onlineRevenue: summary.onlineRevenue + Number(row.onlineRevenue || 0),
      totalRevenue: summary.totalRevenue + Number(row.totalRevenue || 0),
    }),
    { posRevenue: 0, onlineRevenue: 0, totalRevenue: 0 },
  );
}

export default function BodReportsSection({
  branches = [],
  overview,
  MetricGrid,
  operationsBranchRevenueRows,
  money,
  Table,
  PaginationControls,
  posOrders,
  onlineOrders,
  loading,
  error,
}) {
  const revenueSummary = buildRevenueSummary(operationsBranchRevenueRows);

  return (
    <ReportsWorkspace
      branches={branches}
      scopeLabel="điều hành"
      overview={{ ...(overview || {}), ...revenueSummary }}
      MetricGrid={MetricGrid}
      Table={Table}
      PaginationControls={PaginationControls}
      money={money}
      posOrders={posOrders}
      onlineOrders={onlineOrders}
      loading={loading}
      error={error}
    />
  );
}
