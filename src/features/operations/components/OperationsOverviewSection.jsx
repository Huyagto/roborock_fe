import PaymentReconciliationPanel from "./PaymentReconciliationPanel";
import ReportsWorkspace from "@/features/reporting/components/ReportsWorkspace";
import {
  AdminActionButton,
  AdminActionList,
  AdminEmptyState,
  AdminPanel,
  AdminPanelHeader,
  AdminStack,
} from "@/shared/ui/admin/AdminLayout";

function buildRevenueSummary(rows) {
  return rows.reduce(
    (summary, row) => ({
      posRevenue: summary.posRevenue + Number(row.posRevenue || 0),
      onlineRevenue: summary.onlineRevenue + Number(row.onlineRevenue || 0),
      totalRevenue: summary.totalRevenue + Number(row.totalRevenue || 0),
      totalOrders: summary.totalOrders + Number(row.totalOrders || 0),
    }),
    { posRevenue: 0, onlineRevenue: 0, totalRevenue: 0, totalOrders: 0 },
  );
}

export default function OperationsOverviewSection({
  activeId,
  branches = [],
  overview,
  MetricGrid,
  operationsBranchRevenueRows,
  transfers,
  setActiveId,
  formatCountBadge,
  lowStockRows,
  operationsSlowMovingRows,
  operationsProcurementRows,
  money,
  Table,
  PaginationControls,
  posOrders,
  onlineOrders,
  loading,
  error,
}) {
  const pendingTransferRows = transfers.filter((row) => String(row.status || "").toUpperCase() === "APPROVED");
  const revenueSummary = buildRevenueSummary(operationsBranchRevenueRows);

  const normalizedOverview = {
    ...(overview || {}),
    posRevenue: revenueSummary.posRevenue,
    onlineRevenue: revenueSummary.onlineRevenue,
    totalRevenue: revenueSummary.totalRevenue,
  };

  if (activeId === "reports") {
    return (
      <ReportsWorkspace
        branches={branches}
        scopeLabel="vận hành"
        overview={normalizedOverview}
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

  return (
    <AdminStack>
      <AdminPanel>
        <AdminPanelHeader title="Tổng quan vận hành" description="Theo dõi nhanh doanh thu, tín hiệu tồn kho và các đầu việc đang chờ bộ phận vận hành xử lý." />
        {overview ? <MetricGrid overview={normalizedOverview} /> : <AdminEmptyState>Chưa có tổng quan vận hành.</AdminEmptyState>}
      </AdminPanel>

      <AdminPanel>
        <AdminPanelHeader title="Lối tắt thao tác" description="Từ dashboard có thể đi ngay sang đúng màn hình xử lý thay vì cuộn quá dài." />
        <AdminActionList>
          <AdminActionButton
            title="Cảnh báo tồn"
            description="Xem SKU sắp hết và SKU chậm luân chuyển."
            count={formatCountBadge(lowStockRows.length + operationsSlowMovingRows.length) || "0"}
            tone="critical"
            onClick={() => setActiveId("stockAlerts")}
          />
          <AdminActionButton
            title="Cung ứng"
            description="Chọn nguồn cho yêu cầu từ supervisor và theo dõi tiến độ chuyển kho ở hai tab riêng."
            count={formatCountBadge(operationsProcurementRows.length + pendingTransferRows.length) || "0"}
            tone="attention"
            onClick={() => setActiveId("transferHub")}
          />
        </AdminActionList>
      </AdminPanel>

      <AdminPanel>
        <AdminPanelHeader title="Xem nhanh doanh thu chi nhánh" description="Preview ngắn trước khi đi vào các báo cáo chi tiết." />
        <Table
          rows={operationsBranchRevenueRows.slice(0, 5)}
          columns={[
            { key: "branchName", label: "Chi nhánh" },
            { key: "totalRevenue", label: "Tổng doanh thu", render: (row) => money(row.totalRevenue) },
            { key: "totalOrders", label: "Tổng đơn" },
            { key: "avgOrderValue", label: "TB / đơn", render: (row) => money(row.avgOrderValue) },
          ]}
          emptyText="Chưa có dữ liệu doanh thu theo chi nhánh."
        />
      </AdminPanel>
      <PaymentReconciliationPanel />
    </AdminStack>
  );
}
