import AuditLogSection from "@/features/workbench/sections/admin/AuditLogSection";
import BackofficeUsersSection from "@/features/workbench/sections/admin/BackofficeUsersSection";
import BodReportsSection from "@/features/workbench/sections/bod/BodReportsSection";
import OperationsOverviewSection from "@/features/workbench/sections/operations/OperationsOverviewSection";
import PosOverviewSection from "@/features/workbench/sections/pos/PosOverviewSection";
import SupervisorOverviewSection from "@/features/workbench/sections/supervisor/SupervisorOverviewSection";
import { PaginationControls, Table } from "@/shared/ui/admin/AdminDataTable";
import MetricGrid from "@/features/workbench/components/WorkbenchMetricGrid";
import styles from "@/features/workbench/shell/WorkbenchSurface.module.css";
import BusinessWorkbenchRenderer from "./BusinessWorkbenchRenderer";
export default function GeneralWorkbenchRenderer(props) {
  const {
    activeId,
    loading,
    error,
    overview,
    can,
    canCreatePosSale,
    canUseSupervisorViews,
    canUseOperationsViews,
    canUseBodViews,
    branches,
    transfers,
    notifications,
    lowStockRows,
    operationsSlowMovingRows,
    operationsBranchRevenueRows,
    operationsOrderStatusRows,
    operationsProcurementRows,
    roles,
    auditLogs,
    auditLogPagination,
    setAuditLogPage,
    returnWarrantyRows,
    unreadNotificationsCount,
    pendingPosPickOrders,
    myPosOrders,
    posOrders,
    onlineOrders,
    scopedUsers,
    employeeEdit,
    setEmployeeEdit,
    userRoleOptions,
    userCreateForm,
    setUserCreateForm,
    userBranchFilter,
    setUserBranchFilter,
    visibleUsers,
    branchReportNote,
    setBranchReportNote,
    supervisorOrderStatusRows,
    supervisorEmployeeSalesRows,
    submitBranchReport,
    setActiveId,
    submitUserCreate,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    toggleEmployeeStatus,
    money,
    formatCountBadge,
    getNotificationTitle,
    getNotificationBody,
    getUserStatusLabel,
    dateTime,
    getPosOrderStatusLabel,
  } = props;
    if (activeId === "overview" || activeId === "reports") {
      if (canCreatePosSale && !canUseSupervisorViews) {
        return <PosOverviewSection myPosOrders={myPosOrders} pendingPosPickOrders={pendingPosPickOrders} returnWarrantyRows={returnWarrantyRows} unreadNotificationsCount={unreadNotificationsCount} notifications={notifications} branches={branches} getPosOrderStatusLabel={getPosOrderStatusLabel} getNotificationTitle={getNotificationTitle} getNotificationBody={getNotificationBody} dateTime={dateTime} />;
      }

      if (canUseSupervisorViews) {
        return <SupervisorOverviewSection activeId={activeId} overview={overview} MetricGrid={MetricGrid} Table={Table} PaginationControls={PaginationControls} supervisorOrderStatusRows={supervisorOrderStatusRows} supervisorEmployeeSalesRows={supervisorEmployeeSalesRows} posOrders={posOrders} onlineOrders={onlineOrders} money={money} branchReportNote={branchReportNote} setBranchReportNote={setBranchReportNote} submitBranchReport={submitBranchReport} loading={loading} error={error} />;
      }

      if (canUseOperationsViews && !canUseBodViews) {
        return (
          <OperationsOverviewSection
            activeId={activeId}
            branches={branches}
            overview={overview}
            MetricGrid={MetricGrid}
            operationsBranchRevenueRows={operationsBranchRevenueRows}
            operationsOrderStatusRows={operationsOrderStatusRows}
            transfers={transfers}
            notifications={notifications}
            setActiveId={setActiveId}
            formatCountBadge={formatCountBadge}
            lowStockRows={lowStockRows}
            operationsSlowMovingRows={operationsSlowMovingRows}
            operationsProcurementRows={operationsProcurementRows}
            money={money}
            Table={Table}
            PaginationControls={PaginationControls}
            posOrders={posOrders}
            onlineOrders={onlineOrders}
            loading={loading}
            error={error}
          />
        );
      }

      if (canUseBodViews) {
        return (
          <BodReportsSection
            branches={branches}
            overview={overview}
            MetricGrid={MetricGrid}
            operationsBranchRevenueRows={operationsBranchRevenueRows}
            money={money}
            Table={Table}
            PaginationControls={PaginationControls}
            posOrders={posOrders}
            onlineOrders={onlineOrders}
            loading={loading}
            error={error}
          />
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Tổng quan</h2>
                <p>{overview?.scope === "global" ? "Phạm vi toàn hệ thống" : "Phạm vi theo chi nhánh được gắn"}</p>
              </div>
            </div>
            {overview ? <MetricGrid overview={overview} /> : <div className={styles.emptyBox}>Chưa có tổng quan.</div>}
          </section>
        </section>
      );
    }

    if (activeId === "team" || activeId === "staff" || activeId === "employees" || activeId === "users") {
      return (
        <BackofficeUsersSection
          canUpdateUsers={can("user.update") && !canUseSupervisorViews}
          canUseSupervisorViews={canUseSupervisorViews}
          loading={loading}
          scopedUsers={scopedUsers}
          branches={branches}
          employeeEdit={employeeEdit}
          setEmployeeEdit={setEmployeeEdit}
          startEmployeeEdit={startEmployeeEdit}
          cancelEmployeeEdit={cancelEmployeeEdit}
          saveEmployeeEdit={saveEmployeeEdit}
          toggleEmployeeBranch={toggleEmployeeBranch}
          toggleEmployeeStatus={toggleEmployeeStatus}
          userRoleOptions={userRoleOptions}
          userCreateForm={userCreateForm}
          setUserCreateForm={setUserCreateForm}
          submitUserCreate={submitUserCreate}
          userBranchFilter={userBranchFilter}
          setUserBranchFilter={setUserBranchFilter}
          visibleUsers={visibleUsers}
          Table={Table}
          supervisorEmployeeSalesRows={supervisorEmployeeSalesRows}
          money={money}
          getUserStatusLabel={getUserStatusLabel}
        />
      );
    }

    if (activeId === "roles") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Role catalog</h2>
                <p>Danh sách role chuẩn và số permission đang gắn.</p>
              </div>
            </div>
            <Table
              rows={roles}
              columns={[
                { key: "name", label: "Role" },
                { key: "roleGroupLabel", label: "Nhóm" },
                { key: "permissions", label: "Permission", render: (row) => row.permissions?.length || 0 },
              ]}
            />
          </section>
        </section>
      );
    }

    if (activeId === "branches" || activeId === "branch") {
      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Chi nhánh</h2>
                <p>Danh sách chi nhánh và kho gắn kèm.</p>
              </div>
            </div>
            <Table
              rows={branches}
              columns={[
                { key: "name", label: "Tên chi nhánh" },
                { key: "location", label: "Khu vực", render: (row) => [row.city, row.district].filter(Boolean).join(" / ") || "-" },
                { key: "manager", label: "Quản lý", render: (row) => row.manager?.fullName || "-" },
                { key: "warehouses", label: "Kho", render: (row) => row.warehouses.map((warehouse) => warehouse.name).join(", ") || "-" },
              ]}
            />
          </section>
        </section>
      );
    }
  if (activeId === "audit" || activeId === "logs") {
    return <AuditLogSection auditLogs={auditLogs} pagination={auditLogPagination} onPageChange={setAuditLogPage} dateTime={dateTime} />;
  }

    return <BusinessWorkbenchRenderer {...props} />;

}
