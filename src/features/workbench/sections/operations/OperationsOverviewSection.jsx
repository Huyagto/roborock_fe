import { useMemo, useState } from "react";
import PaymentReconciliationPanel from "./PaymentReconciliationPanel";
import {
  AdminActionButton,
  AdminActionList,
  AdminEmptyState,
  AdminPanel,
  AdminPanelHeader,
  AdminReportGrid,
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

function buildPagedConfig(rows, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    rows: rows.slice(start, start + pageSize),
    totalItems: rows.length,
    totalPages,
    safePage,
  };
}

export default function OperationsOverviewSection({
  activeId,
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
  reportRevenueByDayRows,
  reportRevenueByMonthRows,
  reportRevenueByYearRows,
}) {
  const [dayPage, setDayPage] = useState(1);
  const [monthPage, setMonthPage] = useState(1);
  const [yearPage, setYearPage] = useState(1);
  const pageSize = 12;

  const pendingTransferRows = transfers.filter((row) => String(row.status || "").toUpperCase() === "APPROVED");
  const revenueSummary = buildRevenueSummary(operationsBranchRevenueRows);

  const normalizedOverview = {
    ...(overview || {}),
    posRevenue: revenueSummary.posRevenue,
    onlineRevenue: revenueSummary.onlineRevenue,
    totalRevenue: revenueSummary.totalRevenue,
  };

  const dayConfig = useMemo(
    () => buildPagedConfig(reportRevenueByDayRows, dayPage, pageSize),
    [dayPage, reportRevenueByDayRows],
  );
  const monthConfig = useMemo(
    () => buildPagedConfig(reportRevenueByMonthRows, monthPage, pageSize),
    [monthPage, reportRevenueByMonthRows],
  );
  const yearConfig = useMemo(
    () => buildPagedConfig(reportRevenueByYearRows, yearPage, pageSize),
    [yearPage, reportRevenueByYearRows],
  );

  const reportColumns = [
    { key: "periodLabel", label: "Mốc thời gian" },
    { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
    { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
    { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
    { key: "totalOrders", label: "Tổng đơn" },
  ];

  if (activeId === "reports") {
    return (
      <AdminStack>
        <AdminReportGrid>
          <AdminPanel as="article">
            <AdminPanelHeader title="Doanh thu theo ngày" description="Các mốc gần nhất trên toàn hệ thống." />
            <Table rows={dayConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo ngày." />
            <PaginationControls
              page={dayConfig.safePage}
              totalPages={dayConfig.totalPages}
              totalItems={dayConfig.totalItems}
              pageSize={pageSize}
              onPageChange={setDayPage}
            />
          </AdminPanel>

          <AdminPanel as="article">
            <AdminPanelHeader title="Doanh thu theo tháng" description="Theo dõi xu hướng doanh thu theo từng tháng." />
            <Table rows={monthConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo tháng." />
            <PaginationControls
              page={monthConfig.safePage}
              totalPages={monthConfig.totalPages}
              totalItems={monthConfig.totalItems}
              pageSize={pageSize}
              onPageChange={setMonthPage}
            />
          </AdminPanel>

          <AdminPanel as="article">
            <AdminPanelHeader title="Doanh thu theo năm" description="Tóm tắt xu hướng doanh thu dài hạn." />
            <Table rows={yearConfig.rows} columns={reportColumns} emptyText="Chưa có doanh thu theo năm." />
            <PaginationControls
              page={yearConfig.safePage}
              totalPages={yearConfig.totalPages}
              totalItems={yearConfig.totalItems}
              pageSize={pageSize}
              onPageChange={setYearPage}
            />
          </AdminPanel>
        </AdminReportGrid>
      </AdminStack>
    );
  }

  return (
    <AdminStack>
      <AdminPanel>
        <AdminPanelHeader title="Dashboard vận hành" description="Theo dõi nhanh doanh thu, tín hiệu tồn kho và các đầu việc đang chờ OPS xử lý." />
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
            title="Yêu cầu nhập"
            description="Xử lý yêu cầu nhập từ supervisor và chuyển tiếp lên BOD khi cần."
            count={formatCountBadge(operationsProcurementRows.length) || "0"}
            tone="attention"
            onClick={() => setActiveId("procurementOps")}
          />
          <AdminActionButton
            title="Điều phối kho"
            description="Xử lý các yêu cầu chuyển hàng đang chờ Operations điều phối."
            count={formatCountBadge(pendingTransferRows.length) || "0"}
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
