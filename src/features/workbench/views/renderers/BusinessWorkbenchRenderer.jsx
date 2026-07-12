import ContentSection from "@/features/workbench/sections/content/ContentSection";
import ProcurementWorkflowSection from "@/features/workbench/sections/procurement/ProcurementWorkflowSection";
import { Table } from "@/features/workbench/components/WorkbenchPrimitives";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function BusinessWorkbenchRenderer(props) {
  const { activeId, partners, campaigns, leads, contracts, money, bodSummary, user, setActiveId, importForm, setImportForm, warehouses, procurementProductOptions, procurementProductOptionMap, submitImportReceipt, loading, approvedProcurementRows, procurementReceiveForm, setProcurementReceiveForm, confirmProcurementReceipt, importReceipts, dateTime, canUseOperationsViews, canUseBodViews, transfers, operationsProcurementRows, notifications, operationsFaultyRows, formatCountBadge, updateTransferStatus, updateProcurementStatusAction, getNotificationTitle, getNotificationBody, markNotificationRead, procurementRequests, auditLogs, supervisorTransferRows, pendingStocktakingApprovals, approveStocktakingReport, submitSupervisorProcurementRequest, normalizeVietnameseText } = props;
    if (["partners", "campaigns", "leads", "contracts", "performance"].includes(activeId)) {
      const bodTitles = {
        partners: "Đối tác",
        campaigns: "Chiến dịch Marketing",
        leads: "Khách hàng tiềm năng",
        contracts: "Hợp đồng",
        performance: "Hiệu suất & KPI"
      };

      const columnsMap = {
        partners: [
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "name", label: "Tên đối tác" },
          { key: "type", label: "Loại" },
          { key: "status", label: "Trạng thái" }
        ],
        campaigns: [
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "name", label: "Tên chiến dịch" },
          { key: "partner", label: "Đối tác", render: (row) => row.partner?.name || "-" },
          { key: "status", label: "Trạng thái" }
        ],
        leads: [
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "name", label: "Tên Khách Hàng" },
          { key: "phone", label: "Số ĐT" },
          { key: "status", label: "Trạng thái" }
        ],
        contracts: [
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          { key: "title", label: "Hợp đồng" },
          { key: "partner", label: "Đối tác", render: (row) => row.partner?.name || "-" },
          { key: "value", label: "Giá trị", render: (row) => money(row.value) },
          { key: "status", label: "Trạng thái" }
        ]
      };

      const rowsMap = {
        partners,
        campaigns,
        leads,
        contracts
      };

      if (activeId === "performance") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Hiệu suất & KPI</h2><p>Báo cáo tổng quan về hiệu suất chiến dịch.</p></div>
              </div>
              <div className={styles.metricGrid}>
              {bodSummary ? (
                <>
                  <article className={styles.metricCard}><span>Khách hàng</span><strong>{bodSummary.customers}</strong></article>
                  <article className={styles.metricCard}><span>Lead cần chăm sóc</span><strong>{bodSummary.leads}</strong></article>
                  <article className={styles.metricCard}><span>Doanh thu online</span><strong>{money(bodSummary.revenue)}</strong></article>
                  <article className={styles.metricCard}><span>Đơn hủy</span><strong>{bodSummary.cancelled}</strong></article>
                </>
              ) : <p>Đang tải dữ liệu...</p>}
              </div>
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Đơn hàng gần đây</h2></div>
              </div>
              <Table
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "amount", label: "Giá trị", render: (row) => money(row.totalAmount) },
                  { key: "status", label: "Trạng thái" },
                ]}
                rows={bodSummary?.latestOrders || []}
                emptyText="Chưa có dữ liệu."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{bodTitles[activeId]}</h2><p>Chức năng quản lý {bodTitles[activeId].toLowerCase()} cho khối điều hành.</p></div>
            </div>
            <Table
              columns={columnsMap[activeId]}
              rows={rowsMap[activeId]}
              emptyText={`Chưa có dữ liệu cho ${bodTitles[activeId].toLowerCase()}.`}
            />
          </section>
        </section>
      );
    }

    if (["products", "hiddenProducts", "catalog", "media", "sections"].includes(activeId)) {
        return (
          <section className={styles.cmsEmbed}>
            <ContentSection activeId={activeId} user={user} setActiveId={setActiveId} />
        </section>
      );
    }

    if (["inbound", "approvals"].includes(activeId)) {
      return (
        <ProcurementWorkflowSection
          activeId={activeId}
          importForm={importForm}
          setImportForm={setImportForm}
          warehouses={warehouses}
          procurementProductOptions={procurementProductOptions}
          procurementProductOptionMap={procurementProductOptionMap}
          submitImportReceipt={submitImportReceipt}
          loading={loading}
          approvedProcurementRows={approvedProcurementRows}
          procurementReceiveForm={procurementReceiveForm}
          setProcurementReceiveForm={setProcurementReceiveForm}
          confirmProcurementReceipt={confirmProcurementReceipt}
          importReceipts={importReceipts}
          Table={Table}
          dateTime={dateTime}
          canUseOperationsViews={canUseOperationsViews}
          canUseBodViews={canUseBodViews}
          transfers={transfers}
          operationsProcurementRows={operationsProcurementRows}
          notifications={notifications}
          operationsFaultyRows={operationsFaultyRows}
          setActiveId={setActiveId}
          formatCountBadge={formatCountBadge}
          updateTransferStatus={updateTransferStatus}
          updateProcurementStatusAction={updateProcurementStatusAction}
          getNotificationTitle={getNotificationTitle}
          getNotificationBody={getNotificationBody}
          markNotificationRead={markNotificationRead}
          procurementRequests={procurementRequests}
          auditLogs={auditLogs}
          supervisorTransferRows={supervisorTransferRows}
          pendingStocktakingApprovals={pendingStocktakingApprovals}
          approveStocktakingReport={approveStocktakingReport}
          submitSupervisorProcurementRequest={submitSupervisorProcurementRequest}
          normalizeVietnameseText={normalizeVietnameseText}
        />
      );
    }
    return <div className={styles.emptyBox}>Section chưa hỗ trợ.</div>;

}
