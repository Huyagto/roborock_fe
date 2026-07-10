import { useState } from "react";
import AppRouteLoading from "@/components/loading/AppRouteLoading";
import BackofficeUsersSection from "@/features/workbench/sections/admin/BackofficeUsersSection";
import BodOperationsSection from "@/features/workbench/sections/bod/BodOperationsSection";
import BodOverviewSection from "@/features/workbench/sections/bod/BodOverviewSection";
import ContentSection from "@/features/workbench/sections/content/ContentSection";
import FaultyRepairsSection from "@/features/workbench/sections/inventory/FaultyRepairsSection";
import InventorySection from "@/features/workbench/sections/inventory/InventorySection";
import OutboundQueueSection from "@/features/workbench/sections/inventory/OutboundQueueSection";
import StocktakingSection from "@/features/workbench/sections/inventory/StocktakingSection";
import TransferHistorySection from "@/features/workbench/sections/inventory/TransferHistorySection";
import TransfersSection from "@/features/workbench/sections/inventory/TransfersSection";
import WarehouseProcurementRequestSection from "@/features/workbench/sections/inventory/WarehouseProcurementRequestSection";
import OperationsApprovalsSectionV2 from "@/features/workbench/sections/operations/OperationsApprovalsSectionV2";
import OperationsFaultySection from "@/features/workbench/sections/operations/OperationsFaultySection";
import OperationsOverviewSectionV2 from "@/features/workbench/sections/operations/OperationsOverviewSectionV2";
import OperationsProcurementSectionV2 from "@/features/workbench/sections/operations/OperationsProcurementSectionV2";
import OperationsStockAlertsSection from "@/features/workbench/sections/operations/OperationsStockAlertsSection";
import OperationsTransferHubSection from "@/features/workbench/sections/operations/OperationsTransferHubSection";
import PosCheckoutSection from "@/features/workbench/sections/pos/PosCheckoutSection";
import PosOrdersSection from "@/features/workbench/sections/pos/PosOrdersSection";
import PosOverviewSection from "@/features/workbench/sections/pos/PosOverviewSection";
import AfterSalesSection from "@/features/workbench/sections/service/AfterSalesSection";
import CustomerWorkbenchSection from "@/features/workbench/sections/service/CustomerWorkbenchSection";
import NotificationsSection from "@/features/workbench/sections/service/NotificationsSection";
import OnlineOrdersSection from "@/features/workbench/sections/service/OnlineOrdersSection";
import SupervisorOverviewSection from "@/features/workbench/sections/supervisor/SupervisorOverviewSection";
import TechWorkbenchSection from "@/features/workbench/sections/tech/TechWorkbenchSection";
import { MetricGrid, PaginationControls, Table } from "@/features/workbench/components/WorkbenchPrimitives";
import styles from "./RoleWorkbenchPage.module.css";
const AUDIT_FIELD_LABELS = {
  id: "ID",
  sku: "SKU",
  name: "Tên sản phẩm",
  slug: "Đường dẫn",
  badge: "Nhãn",
  brand: "Thương hiệu",
  price: "Giá",
  salePrice: "Giá khuyến mãi",
  stock: "Tồn kho",
  status: "Trạng thái",
  description: "Mô tả",
  categoryId: "Danh mục",
  supplierId: "Nhà cung cấp",
};

const AUDIT_HIDDEN_KEYS = new Set([
  "createdAt",
  "updatedAt",
  "deletedAt",
  "images",
  "videos",
  "productImages",
  "category",
  "supplier",
]);

function getAuditFieldLabel(key) {
  return AUDIT_FIELD_LABELS[key] || key;
}

function safeStringify(value) {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function formatAuditPrimitive(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (Array.isArray(value)) return `${value.length} mục`;
  if (typeof value === "object") return "Dữ liệu phức tạp";
  return String(value);
}

function getAuditChanges(oldValue, newValue) {
  const oldData = oldValue && typeof oldValue === "object" ? oldValue : {};
  const newData = newValue && typeof newValue === "object" ? newValue : {};

  const keys = Array.from(
    new Set([...Object.keys(oldData), ...Object.keys(newData)])
  );

  return keys
    .filter((key) => !AUDIT_HIDDEN_KEYS.has(key))
    .map((key) => ({
      key,
      label: getAuditFieldLabel(key),
      oldValue: oldData[key],
      newValue: newData[key],
    }))
    .filter((item) => safeStringify(item.oldValue) !== safeStringify(item.newValue));
}
export default function WorkbenchSectionRenderer(props) {
  const [selectedAuditId, setSelectedAuditId] = useState("");
  const [selectedBodProcurementId, setSelectedBodProcurementId] = useState("");
  const {
    activeId,
    loading,
    overview,
    inventory,
    faultyProducts,
    shifts,
    isBranchWorkbench,
    can,
    canCreatePosSale,
    canUseSupervisorViews,
    canUseOperationsViews,
    canUseBodViews,
    canUseServiceViews,
    canUseTechViews,
    canCreateOutbound,
    branches,
    transfers,
    notifications,
    procurementRequests,
    lowStockRows,
    operationsSlowMovingRows,
    operationsBranchRevenueRows,
    operationsOrderStatusRows,
    operationsBranchInventoryRows,
    operationsTransferAvailabilityRows,
    operationsProcurementRows,
    operationsFaultyRows,
    warehouses,
    currentInventoryProducts,
    transferSourceProductOptions,
    transferSourceProductOptionMap,
    procurementProductOptions,
    procurementProductOptionMap,
    pickRequests,
    stocktakingForm,
    setStocktakingForm,
    stocktakings,
    faultyForm,
    setFaultyForm,
    posOrders,
    posSaleHistoryRows,
    selectedOrderId,
    setSelectedOrderId,
    selectedOrder,
    orderSearch,
    setOrderSearch,
    filteredOnlineOrders,
    selectedOnlineOrderId,
    selectedOnlineOrder,
    selectedOnlineOrderHistory,
    onlineOrderSearch,
    setOnlineOrderSearch,
    onlineOrderStatusFilter,
    setOnlineOrderStatusFilter,
    serviceOrderForm,
    setServiceOrderForm,
    onlineOrders,
    ticketForm,
    setTicketForm,
    selectedCustomerHistory,
    loadingCustomerHistory,
    loadCustomerHistory,
    filteredServiceTickets,
    ticketStatusFilter,
    setTicketStatusFilter,
    roles,
    auditLogs,
    auditLogPagination,
    setAuditLogPage,
    bodSummary,
    partners,
    campaigns,
    leads,
    contracts,
    techWarrantyTickets,
    setSelectedTechTicketId,
    acceptTechTicket,
    techFaultyRows,
    preloadTechDiagnostic,
    updateFaultyStatus,
    selectedTechTicket,
    techForm,
    setTechForm,
    saveTechDiagnostic,
    escalateTechCase,
    appointments,
    parts,
    techHistoryRows,
    techFaultyReportRows,
    customerSearch,
    setCustomerSearch,
    filteredCustomers,
    selectedCustomerId,
    setSelectedCustomerId,
    customers,
    customerForm,
    setCustomerForm,
    returnWarrantyRows,
    posInventoryRows,
    filteredPosInventory,
    unreadNotificationsCount,
    pendingPosPickOrders,
    posSearch,
    setPosSearch,
    setPosPage,
    posCategory,
    setPosCategory,
    posCategories,
    pagedPosInventory,
    safePosPage,
    posTotalPages,
    selectedProductId,
    setSelectedProductId,
    selectedProductRow,
    posCart,
    selectedCustomer,
    promoInput,
    setPromoInput,
    promoCode,
    setPromoCode,
    appliedPromotion,
    posSaleForm,
    setPosSaleForm,
    cashReceived,
    myPosOrders,
    lastInvoiceOrderId,
    importForm,
    importReceipts,
    setImportForm,
    suppliers,
    procurementReceiveForm,
    setProcurementReceiveForm,
    approvedProcurementRows,
    pendingStocktakingApprovals,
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
    supervisorTransferRows,
    warehouseTransferHistoryRows,
    opsFaultyEscalation,
    setOpsFaultyEscalation,
    transferForm,
    setTransferForm,
    transferDestinationWarehouses,
    inventoryScopeLabel,
    inventorySearch,
    setInventorySearch,
    setInventoryPage,
    inventoryBranchId,
    setInventoryBranchId,
    setInventoryWarehouseId,
    inventoryWarehouseId,
    inventoryWarehouseOptions,
    inventorySummaryRows,
    pagedInventoryRows,
    selectedInventoryId,
    setSelectedInventoryId,
    safeInventoryPage,
    inventoryTotalPages,
    pageSize,
    selectedInventoryRow,
    inventoryHistoryRows,
    reportRevenueByDayRows,
    reportRevenueByMonthRows,
    reportRevenueByYearRows,
    submitBranchReport,
    setActiveId,
    submitTransfer,
    addTransferItem,
    removeTransferItem,
    updateTransferItem,
    submitProcurementRequest,
    addImportItem,
    removeImportItem,
    updateImportItem,
    completePickRequest,
    submitStocktaking,
    submitStocktakingReport,
    approveStocktakingReport,
    addStocktakingItem,
    removeStocktakingItem,
    updateStocktakingItem,
    submitFaultyProduct,
    printInvoice,
    exportInvoice,
    cancelPosOrder,
    syncServiceOrderForm,
    submitOnlineOrderUpdate,
    updateOnlineOrderStatus,
    createShippingOrder,
    simulateShippingDelivered,
    requestWarehouseForOnlineOrder,
    submitCustomerTicket,
    updateCustomerTicketStatusAction,
    submitUserCreate,
    startEmployeeEdit,
    cancelEmployeeEdit,
    toggleEmployeeBranch,
    saveEmployeeEdit,
    toggleEmployeeStatus,
    startCustomerEdit,
    startCustomerCreate,
    submitCustomerForm,
    markNotificationRead,
    refreshNotifications,
    addProductToCart,
    requestWarehouseForPosProduct,
    applyPromoCode,
    updateCartQuantity,
    updateCashReceived,
    cashChange,
    cashShortage,
    posCartSubtotal,
    promoDiscount,
    posCartTotal,
    submitPosSale,
    submitImportReceipt,
    confirmProcurementReceipt,
    updateTransferStatus,
    exportTransferSlip,
    updateProcurementStatusAction,
    submitOpsFaultyEscalation,
    submitSupervisorProcurementRequest,
    money,
    formatCountBadge,
    getCustomerLabel,
    getCustomerContact,
    getNotificationTitle,
    getNotificationBody,
    getTicketTypeLabel,
    getTechClassificationLabel,
    getTechRecommendationLabel,
    getUserStatusLabel,
    dateTime,
    normalizeVietnameseText,
    getOnlineOrderStatusLabel,
    getPosOrderStatusLabel,
    getWarehousePickRequestStatusLabel,
    user,
  } = props;

  const selectedAuditLog = selectedAuditId
    ? auditLogs.find((item) => String(item.id) === String(selectedAuditId)) || null
    : null;
  const pendingBodProcurementRows = procurementRequests
    .filter((item) => String(item.status || "") === "WAITING_BOD_APPROVAL")
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
  const selectedBodProcurement = pendingBodProcurementRows.find((item) => String(item.id) === String(selectedBodProcurementId))
    || pendingBodProcurementRows[0]
    || null;

if (loading && !overview && !inventory.length && !faultyProducts.length) {
      return <AppRouteLoading variant={isBranchWorkbench ? "staff" : "admin"} fullscreen />;
    }

    if (activeId === "overview" || activeId === "reports") {
      if (canCreatePosSale && !canUseSupervisorViews) {
        return <PosOverviewSection shifts={shifts} myPosOrders={myPosOrders} pendingPosPickOrders={pendingPosPickOrders} returnWarrantyRows={returnWarrantyRows} unreadNotificationsCount={unreadNotificationsCount} notifications={notifications} branches={branches} getPosOrderStatusLabel={getPosOrderStatusLabel} getNotificationTitle={getNotificationTitle} getNotificationBody={getNotificationBody} dateTime={dateTime} />;
      }

      if (canUseSupervisorViews) {
        return <SupervisorOverviewSection activeId={activeId} overview={overview} MetricGrid={MetricGrid} Table={Table} PaginationControls={PaginationControls} supervisorOrderStatusRows={supervisorOrderStatusRows} supervisorEmployeeSalesRows={supervisorEmployeeSalesRows} money={money} branchReportNote={branchReportNote} setBranchReportNote={setBranchReportNote} submitBranchReport={submitBranchReport} loading={loading} reportRevenueByDayRows={reportRevenueByDayRows} reportRevenueByMonthRows={reportRevenueByMonthRows} reportRevenueByYearRows={reportRevenueByYearRows} />;
      }

      if (canUseOperationsViews && !canUseBodViews) {
        return (
          <OperationsOverviewSectionV2
            activeId={activeId}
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
            reportRevenueByDayRows={reportRevenueByDayRows}
            reportRevenueByMonthRows={reportRevenueByMonthRows}
            reportRevenueByYearRows={reportRevenueByYearRows}
          />
        );
      }

      if (canUseBodViews) {
        return (
          <BodOverviewSection
            activeId={activeId}
            overview={overview}
            MetricGrid={MetricGrid}
            operationsBranchRevenueRows={operationsBranchRevenueRows}
            procurementRequests={procurementRequests}
            auditLogs={auditLogs}
            importReceipts={importReceipts}
            operationsFaultyRows={operationsFaultyRows}
            setActiveId={setActiveId}
            formatCountBadge={formatCountBadge}
            money={money}
            Table={Table}
            reportRevenueByDayRows={reportRevenueByDayRows}
            reportRevenueByMonthRows={reportRevenueByMonthRows}
            reportRevenueByYearRows={reportRevenueByYearRows}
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

    if (activeId === "inventory") {
      return (
        <InventorySection
          mode={canUseOperationsViews && !canUseBodViews ? "operations-total" : "default"}
          inventoryScopeLabel={inventoryScopeLabel}
          inventorySearch={inventorySearch}
          setInventorySearch={setInventorySearch}
          setInventoryPage={setInventoryPage}
          inventoryBranchId={inventoryBranchId}
          setInventoryBranchId={setInventoryBranchId}
          setInventoryWarehouseId={setInventoryWarehouseId}
          branches={branches}
          inventoryWarehouseId={inventoryWarehouseId}
          inventoryWarehouseOptions={inventoryWarehouseOptions}
          inventorySummaryRows={inventorySummaryRows}
          pagedInventoryRows={pagedInventoryRows}
          dateTime={dateTime}
          setSelectedInventoryId={setSelectedInventoryId}
          selectedInventoryId={selectedInventoryId}
          Table={Table}
          PaginationControls={PaginationControls}
          safeInventoryPage={safeInventoryPage}
          inventoryTotalPages={inventoryTotalPages}
          pageSize={pageSize}
          selectedInventoryRow={selectedInventoryRow}
          inventoryHistoryRows={inventoryHistoryRows}
        />
      );
    }

    if (activeId === "operations" && canUseOperationsViews && !canUseBodViews) {
      return <OperationsOverviewSectionV2 activeId="overview" overview={overview} MetricGrid={MetricGrid} operationsBranchRevenueRows={operationsBranchRevenueRows} operationsOrderStatusRows={operationsOrderStatusRows} transfers={transfers} notifications={notifications} setActiveId={setActiveId} formatCountBadge={formatCountBadge} lowStockRows={lowStockRows} operationsSlowMovingRows={operationsSlowMovingRows} operationsProcurementRows={operationsProcurementRows} money={money} Table={Table} PaginationControls={PaginationControls} reportRevenueByDayRows={reportRevenueByDayRows} reportRevenueByMonthRows={reportRevenueByMonthRows} reportRevenueByYearRows={reportRevenueByYearRows} />;
    }

    if (activeId === "stockAlerts" && canUseOperationsViews && !canUseBodViews) {
      return <OperationsStockAlertsSection lowStockRows={lowStockRows} operationsSlowMovingRows={operationsSlowMovingRows} Table={Table} dateTime={dateTime} />;
    }

    if (activeId === "transferHub" && canUseOperationsViews && !canUseBodViews) {
      return <OperationsTransferHubSection transferForm={transferForm} setTransferForm={setTransferForm} warehouses={warehouses} transferDestinationWarehouses={transferDestinationWarehouses} transferSourceProductOptions={transferSourceProductOptions} transferSourceProductOptionMap={transferSourceProductOptionMap} submitTransfer={submitTransfer} loading={loading} operationsTransferAvailabilityRows={operationsTransferAvailabilityRows} Table={Table} addTransferItem={addTransferItem} removeTransferItem={removeTransferItem} updateTransferItem={updateTransferItem} />;
    }

    if (activeId === "procurementOps" && canUseOperationsViews && !canUseBodViews) {
      return <OperationsProcurementSectionV2 operationsProcurementRows={operationsProcurementRows} Table={Table} loading={loading} updateProcurementStatusAction={updateProcurementStatusAction} importForm={importForm} setImportForm={setImportForm} warehouses={warehouses} procurementProductOptions={procurementProductOptions} procurementProductOptionMap={procurementProductOptionMap} submitProcurementRequest={submitProcurementRequest} addImportItem={addImportItem} removeImportItem={removeImportItem} updateImportItem={updateImportItem} />;
    }

    if (activeId === "faultyOps" && canUseOperationsViews && !canUseBodViews) {
      return <OperationsFaultySection opsFaultyEscalation={opsFaultyEscalation} setOpsFaultyEscalation={setOpsFaultyEscalation} operationsFaultyRows={operationsFaultyRows} submitOpsFaultyEscalation={submitOpsFaultyEscalation} loading={loading} Table={Table} dateTime={dateTime} />;
    }

    if (activeId === "operations" && canUseBodViews) {
      return <BodOverviewSection activeId="overview" overview={overview} MetricGrid={MetricGrid} operationsBranchRevenueRows={operationsBranchRevenueRows} procurementRequests={procurementRequests} auditLogs={auditLogs} importReceipts={importReceipts} operationsFaultyRows={operationsFaultyRows} setActiveId={setActiveId} formatCountBadge={formatCountBadge} money={money} Table={Table} reportRevenueByDayRows={reportRevenueByDayRows} reportRevenueByMonthRows={reportRevenueByMonthRows} reportRevenueByYearRows={reportRevenueByYearRows} />;
    }

    if (activeId === "bodProcurement" && canUseBodViews) {
      return <BodOperationsSection section="procurement" setActiveId={setActiveId} formatCountBadge={formatCountBadge} importForm={importForm} setImportForm={setImportForm} warehouses={warehouses} procurementProductOptions={procurementProductOptions} procurementProductOptionMap={procurementProductOptionMap} submitProcurementRequest={submitProcurementRequest} loading={loading} procurementRequests={procurementRequests} Table={Table} dateTime={dateTime} importReceipts={importReceipts} operationsFaultyRows={operationsFaultyRows} updateFaultyStatus={updateFaultyStatus} />;
    }

    if (activeId === "bodImports" && canUseBodViews) {
      return <BodOperationsSection section="imports" setActiveId={setActiveId} formatCountBadge={formatCountBadge} importForm={importForm} setImportForm={setImportForm} warehouses={warehouses} procurementProductOptions={procurementProductOptions} procurementProductOptionMap={procurementProductOptionMap} submitProcurementRequest={submitProcurementRequest} loading={loading} procurementRequests={procurementRequests} Table={Table} dateTime={dateTime} importReceipts={importReceipts} operationsFaultyRows={operationsFaultyRows} updateFaultyStatus={updateFaultyStatus} />;
    }

    if (activeId === "bodFaulty" && canUseBodViews) {
      return <BodOperationsSection section="faulty" setActiveId={setActiveId} formatCountBadge={formatCountBadge} importForm={importForm} setImportForm={setImportForm} warehouses={warehouses} procurementProductOptions={procurementProductOptions} procurementProductOptionMap={procurementProductOptionMap} submitProcurementRequest={submitProcurementRequest} loading={loading} procurementRequests={procurementRequests} Table={Table} dateTime={dateTime} importReceipts={importReceipts} operationsFaultyRows={operationsFaultyRows} updateFaultyStatus={updateFaultyStatus} />;
    }

    if (activeId === "outboundQueue") {
      return <OutboundQueueSection pickRequests={pickRequests} normalizeVietnameseText={normalizeVietnameseText} money={money} completePickRequest={completePickRequest} loading={loading} dateTime={dateTime} getWarehousePickRequestStatusLabel={getWarehousePickRequestStatusLabel} />;
    }

    if (activeId === "transferCreate") {
      return <WarehouseProcurementRequestSection importForm={importForm} setImportForm={setImportForm} warehouses={warehouses} procurementProductOptions={procurementProductOptions} procurementProductOptionMap={procurementProductOptionMap} addImportItem={addImportItem} removeImportItem={removeImportItem} updateImportItem={updateImportItem} submitSupervisorProcurementRequest={submitSupervisorProcurementRequest} procurementRequests={procurementRequests} Table={Table} dateTime={dateTime} loading={loading} />;
    }

    if (activeId === "transferHistory") {
      return <TransferHistorySection transfers={warehouseTransferHistoryRows} Table={Table} PaginationControls={PaginationControls} dateTime={dateTime} exportTransferSlip={exportTransferSlip} canApproveTransfer={can("workflow.approve")} updateTransferStatus={updateTransferStatus} loading={loading} />;
    }

    if (activeId === "transfers" || activeId === "outbound") {
      return <TransfersSection canPickOutbound={can("inventory.outbound.create")} pickRequests={pickRequests} normalizeVietnameseText={normalizeVietnameseText} money={money} completePickRequest={completePickRequest} loading={loading} canCreateTransfer={canCreateOutbound} canUseSupervisorViews={canUseSupervisorViews} transferForm={transferForm} setTransferForm={setTransferForm} warehouses={warehouses} transferDestinationWarehouses={transferDestinationWarehouses} transferSourceProductOptions={transferSourceProductOptions} transferSourceProductOptionMap={transferSourceProductOptionMap} submitTransfer={submitTransfer} transfers={transfers} Table={Table} dateTime={dateTime} exportTransferSlip={exportTransferSlip} canApproveTransfer={can("workflow.approve")} updateTransferStatus={updateTransferStatus} addTransferItem={addTransferItem} removeTransferItem={removeTransferItem} updateTransferItem={updateTransferItem} getWarehousePickRequestStatusLabel={getWarehousePickRequestStatusLabel} />;
    }

    if (activeId === "stocktakings" || activeId === "stocktake") {
      return <StocktakingSection canCreateStocktake={can("stocktake.create")} canApproveStocktaking={can("workflow.approve")} stocktakingForm={stocktakingForm} setStocktakingForm={setStocktakingForm} warehouses={warehouses} currentInventoryProducts={currentInventoryProducts} submitStocktaking={submitStocktaking} loading={loading} stocktakings={stocktakings} Table={Table} dateTime={dateTime} submitStocktakingReport={submitStocktakingReport} approveStocktakingReport={approveStocktakingReport} addStocktakingItem={addStocktakingItem} removeStocktakingItem={removeStocktakingItem} updateStocktakingItem={updateStocktakingItem} />;
    }

    if (activeId === "faulty" || activeId === "repairs" || (activeId === "tickets" && !canUseServiceViews && !canUseSupervisorViews)) {
      return <FaultyRepairsSection canCreateRepair={can("repair.create")} faultyForm={faultyForm} setFaultyForm={setFaultyForm} warehouses={warehouses} currentInventoryProducts={currentInventoryProducts} submitFaultyProduct={submitFaultyProduct} loading={loading} faultyProducts={faultyProducts} dateTime={dateTime} canUpdateRepair={can("repair.update")} updateFaultyStatus={updateFaultyStatus} />;
    }

    if (activeId === "posOrders" || activeId === "orders") {
      const posOrderRows = canUseSupervisorViews ? posOrders : posSaleHistoryRows;
      const selectedBranchOrder = canUseSupervisorViews
        ? posOrders.find((item) => String(item.id) === String(selectedOrderId)) || posOrders[0] || null
        : selectedOrder;

      return (
        <PosOrdersSection
          canUseSupervisorViews={canUseSupervisorViews}
          orderSearch={orderSearch}
          setOrderSearch={setOrderSearch}
          posOrderRows={posOrderRows}
          getCustomerLabel={getCustomerLabel}
          getPosOrderStatusLabel={getPosOrderStatusLabel}
          money={money}
          dateTime={dateTime}
          setSelectedOrderId={setSelectedOrderId}
          posOrders={posOrders}
          myPosOrders={myPosOrders}
          printInvoice={printInvoice}
          exportInvoice={exportInvoice}
          cancelPosOrder={cancelPosOrder}
          loading={loading}
          Table={Table}
          PaginationControls={PaginationControls}
          selectedBranchOrder={selectedBranchOrder}
          getCustomerContact={getCustomerContact}
          branches={branches}
        />
      );
    }

    if (activeId === "onlineOrders") {
      return (
        <OnlineOrdersSection
          canUseServiceViews={canUseServiceViews}
          canUseSupervisorViews={canUseSupervisorViews}
          onlineOrderSearch={onlineOrderSearch}
          setOnlineOrderSearch={setOnlineOrderSearch}
          onlineOrderStatusFilter={onlineOrderStatusFilter}
          setOnlineOrderStatusFilter={setOnlineOrderStatusFilter}
          filteredOnlineOrders={filteredOnlineOrders}
          syncServiceOrderForm={syncServiceOrderForm}
          getCustomerLabel={getCustomerLabel}
          money={money}
          dateTime={dateTime}
          selectedOnlineOrderId={selectedOnlineOrderId}
          selectedOnlineOrder={selectedOnlineOrder}
          selectedOnlineOrderHistory={selectedOnlineOrderHistory}
          serviceOrderForm={serviceOrderForm}
          setServiceOrderForm={setServiceOrderForm}
          branches={branches}
          submitOnlineOrderUpdate={submitOnlineOrderUpdate}
          loading={loading}
          updateOnlineOrderStatus={updateOnlineOrderStatus}
          createShippingOrder={createShippingOrder}
          simulateShippingDelivered={simulateShippingDelivered}
          requestWarehouseForOnlineOrder={requestWarehouseForOnlineOrder}
          Table={Table}
          getTicketTypeLabel={getTicketTypeLabel}
          onlineOrders={onlineOrders}
          getOnlineOrderStatusLabel={getOnlineOrderStatusLabel}
        />
      );
    }

    if (activeId === "tickets" && canUseServiceViews && !canUseSupervisorViews) {
      return (
        <AfterSalesSection
          activeId={activeId}
          canUseServiceViews={canUseServiceViews}
          canUseSupervisorViews={canUseSupervisorViews}
          ticketForm={ticketForm}
          setTicketForm={setTicketForm}
          setSelectedOrderId={setSelectedOrderId}
          selectedCustomerId={selectedCustomerId}
          setSelectedCustomerId={setSelectedCustomerId}
          customers={customers}
          filteredCustomers={filteredCustomers}
          selectedCustomerHistory={selectedCustomerHistory}
          loadingCustomerHistory={loadingCustomerHistory}
          loadCustomerHistory={loadCustomerHistory}
          onlineOrders={onlineOrders}
          syncServiceOrderForm={syncServiceOrderForm}
          getCustomerLabel={getCustomerLabel}
          submitCustomerTicket={submitCustomerTicket}
          loading={loading}
          returnWarrantyRows={returnWarrantyRows}
          Table={Table}
          getTicketTypeLabel={getTicketTypeLabel}
          dateTime={dateTime}
          money={money}
          myPosOrders={myPosOrders}
          filteredServiceTickets={filteredServiceTickets}
          ticketStatusFilter={ticketStatusFilter}
          setTicketStatusFilter={setTicketStatusFilter}
          updateCustomerTicketStatusAction={updateCustomerTicketStatusAction}
          faultyProducts={faultyProducts}
        />
      );
    }

    if (activeId === "tickets" && canUseSupervisorViews) {
      return (
        <AfterSalesSection
          activeId={activeId}
          canUseServiceViews={canUseServiceViews}
          canUseSupervisorViews={canUseSupervisorViews}
          ticketForm={ticketForm}
          setTicketForm={setTicketForm}
          setSelectedOrderId={setSelectedOrderId}
          selectedCustomerId={selectedCustomerId}
          setSelectedCustomerId={setSelectedCustomerId}
          customers={customers}
          filteredCustomers={filteredCustomers}
          selectedCustomerHistory={selectedCustomerHistory}
          loadingCustomerHistory={loadingCustomerHistory}
          loadCustomerHistory={loadCustomerHistory}
          onlineOrders={onlineOrders}
          syncServiceOrderForm={syncServiceOrderForm}
          getCustomerLabel={getCustomerLabel}
          submitCustomerTicket={submitCustomerTicket}
          loading={loading}
          returnWarrantyRows={returnWarrantyRows}
          Table={Table}
          getTicketTypeLabel={getTicketTypeLabel}
          dateTime={dateTime}
          money={money}
          myPosOrders={myPosOrders}
          filteredServiceTickets={filteredServiceTickets}
          ticketStatusFilter={ticketStatusFilter}
          setTicketStatusFilter={setTicketStatusFilter}
          updateCustomerTicketStatusAction={updateCustomerTicketStatusAction}
          faultyProducts={faultyProducts}
        />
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
  return (
    <>
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Nhật ký hệ thống</h2>
              <p>Xem danh sách thay đổi gần nhất và bấm vào từng dòng để mở chi tiết.</p>
            </div>
          </div>

          <div className={styles.auditLogList}>
            {auditLogs.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`${styles.auditLogRow} ${
                  String(selectedAuditLog?.id) === String(item.id)
                    ? styles.auditLogRowActive
                    : ""
                }`}
                onClick={() => setSelectedAuditId(String(item.id))}
              >
                <div className={styles.auditLogRowTop}>
                  <strong>{item.module || "-"}</strong>
                  <span>{item.action || "-"}</span>
                </div>

                <p>{item.description || "Audit event"}</p>

                <div className={styles.ticketMeta}>
                  <span>{item.user?.email || "-"}</span>
                  <span>{dateTime(item.createdAt)}</span>
                </div>

                <div className={styles.ticketActions}>
                  <span className={styles.secondaryActionButton}>Xem chi tiết</span>
                </div>
              </button>
            ))}

            {!auditLogs.length && (
              <div className={styles.emptyBox}>Chưa có nhật ký hệ thống.</div>
            )}
          </div>

          <PaginationControls
            page={auditLogPagination.page}
            totalPages={auditLogPagination.totalPages}
            totalItems={auditLogPagination.total}
            pageSize={auditLogPagination.limit}
            onPageChange={setAuditLogPage}
          />
        </section>
      </section>

      {selectedAuditLog ? (
        <div
          className={styles.auditLogModalOverlay}
          onClick={() => setSelectedAuditId("")}
        >
          <section
            className={styles.auditLogModal}
            onClick={(event) => event.stopPropagation()}
          >
            <div className={styles.panelHeader}>
              <div>
                <h2>Chi tiết nhật ký</h2>
                <p>Thông tin đầy đủ của bản ghi đang được chọn.</p>
              </div>

              <button
  type="button"
  className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
  onClick={() => setSelectedAuditId("")}
>
  ×
</button>
            </div>

            <div className={styles.auditLogDetail}>
              <div className={styles.orderDetailGrid}>
                <div className={styles.orderDetailBlock}>
                  <span>Module</span>
                  <strong>{selectedAuditLog.module || "-"}</strong>
                  <p>{selectedAuditLog.action || "-"}</p>
                </div>

                <div className={styles.orderDetailBlock}>
                  <span>Người thao tác</span>
                  <strong>
                    {selectedAuditLog.user?.fullName ||
                      selectedAuditLog.user?.email ||
                      "-"}
                  </strong>
                  <p>{selectedAuditLog.user?.email || "-"}</p>
                </div>

                <div className={styles.orderDetailBlock}>
                  <span>Thời gian</span>
                  <strong>{dateTime(selectedAuditLog.createdAt)}</strong>
                  <p>ID: #{selectedAuditLog.id}</p>
                </div>
              </div>

              <div className={styles.auditLogDetailBlock}>
                <span>Mô tả</span>
                <p>{selectedAuditLog.description || "Không có mô tả."}</p>
              </div>

            {(() => {
  const changes = getAuditChanges(
    selectedAuditLog.oldValue,
    selectedAuditLog.newValue
  );

  return (
    <>
      <div className={styles.auditLogDetailBlock}>
        <span>Thay đổi</span>

        {changes.length ? (
          <div className={styles.auditChangeList}>
            {changes.map((change) => (
              <div key={change.key} className={styles.auditChangeRow}>
                <strong>{change.label}</strong>

                <div>
                  <span>Cũ</span>
                  <p>{formatAuditPrimitive(change.oldValue)}</p>
                </div>

                <div>
                  <span>Mới</span>
                  <p>{formatAuditPrimitive(change.newValue)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyBox}>
            Không có field đơn giản nào thay đổi.
          </div>
        )}
      </div>

      <details className={styles.auditRawDetails}>
        <summary>Xem dữ liệu gốc</summary>

        <div className={styles.auditRawGrid}>
          <div className={styles.auditLogDetailBlock}>
            <span>Giá trị cũ</span>
            <pre className={styles.auditLogCode}>
              {selectedAuditLog.oldValue
                ? JSON.stringify(selectedAuditLog.oldValue, null, 2)
                : "Không có"}
            </pre>
          </div>

          <div className={styles.auditLogDetailBlock}>
            <span>Giá trị mới</span>
            <pre className={styles.auditLogCode}>
              {selectedAuditLog.newValue
                ? JSON.stringify(selectedAuditLog.newValue, null, 2)
                : "Không có"}
            </pre>
          </div>
        </div>
      </details>
    </>
  );
})()}
            </div>
          </section>
        </div>
      ) : null}
    </>
  );
}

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

    if (canUseTechViews && ["warranty", "repairs", "appointments", "handover", "diagnostics", "parts", "quality", "settings"].includes(activeId)) {
      return (
        <TechWorkbenchSection
          activeId={activeId}
          loading={loading}
          techWarrantyTickets={techWarrantyTickets}
          setSelectedTechTicketId={setSelectedTechTicketId}
          acceptTechTicket={acceptTechTicket}
          techFaultyRows={techFaultyRows}
          preloadTechDiagnostic={preloadTechDiagnostic}
          updateFaultyStatus={updateFaultyStatus}
          selectedTechTicket={selectedTechTicket}
          getTicketTypeLabel={getTicketTypeLabel}
          getCustomerLabel={getCustomerLabel}
          getTechClassificationLabel={getTechClassificationLabel}
          getTechRecommendationLabel={getTechRecommendationLabel}
          dateTime={dateTime}
          Table={Table}
          techForm={techForm}
          setTechForm={setTechForm}
          saveTechDiagnostic={saveTechDiagnostic}
          escalateTechCase={escalateTechCase}
          appointments={appointments}
          parts={parts}
          money={money}
          techHistoryRows={techHistoryRows}
          techFaultyReportRows={techFaultyReportRows}
        />
      );
    }

    if (activeId === "customers") {
      return (
        <CustomerWorkbenchSection
          canUseServiceViews={canUseServiceViews}
          canUseSupervisorViews={canUseSupervisorViews}
          customerSearch={customerSearch}
          setCustomerSearch={setCustomerSearch}
          filteredCustomers={filteredCustomers}
          selectedCustomerId={selectedCustomerId}
          setSelectedCustomerId={setSelectedCustomerId}
          getCustomerLabel={getCustomerLabel}
          getCustomerContact={getCustomerContact}
          customers={customers}
          filteredServiceTickets={filteredServiceTickets}
          Table={Table}
          dateTime={dateTime}
          money={money}
          getTicketTypeLabel={getTicketTypeLabel}
          onlineOrderStatusFilter={onlineOrderStatusFilter}
          setOnlineOrderStatusFilter={setOnlineOrderStatusFilter}
          filteredOnlineOrders={filteredOnlineOrders}
          updateOnlineOrderStatus={updateOnlineOrderStatus}
          loading={loading}
          startCustomerEdit={startCustomerEdit}
          customerForm={customerForm}
          setCustomerForm={setCustomerForm}
          startCustomerCreate={startCustomerCreate}
          submitCustomerForm={submitCustomerForm}
        />
      );
    }

    if (activeId === "warranty") {
      return (
        <AfterSalesSection
          activeId={activeId}
          canUseServiceViews={canUseServiceViews}
          canUseSupervisorViews={canUseSupervisorViews}
          ticketForm={ticketForm}
          setTicketForm={setTicketForm}
          setSelectedOrderId={setSelectedOrderId}
          selectedCustomerId={selectedCustomerId}
          setSelectedCustomerId={setSelectedCustomerId}
          customers={customers}
          filteredCustomers={filteredCustomers}
          selectedCustomerHistory={selectedCustomerHistory}
          loadingCustomerHistory={loadingCustomerHistory}
          loadCustomerHistory={loadCustomerHistory}
          onlineOrders={onlineOrders}
          syncServiceOrderForm={syncServiceOrderForm}
          getCustomerLabel={getCustomerLabel}
          submitCustomerTicket={submitCustomerTicket}
          loading={loading}
          returnWarrantyRows={returnWarrantyRows}
          Table={Table}
          getTicketTypeLabel={getTicketTypeLabel}
          dateTime={dateTime}
          money={money}
          myPosOrders={myPosOrders}
          filteredServiceTickets={filteredServiceTickets}
          ticketStatusFilter={ticketStatusFilter}
          setTicketStatusFilter={setTicketStatusFilter}
          updateCustomerTicketStatusAction={updateCustomerTicketStatusAction}
          faultyProducts={faultyProducts}
        />
      );
    }

    if (activeId === "notifications") {
      return (
        <NotificationsSection
          title="Thông báo nội bộ"
          description="Các thông báo liên quan đến đơn hàng, kho lấy hàng và phối hợp hậu mãi."
          notifications={notifications}
          getNotificationTitle={getNotificationTitle}
          getNotificationBody={getNotificationBody}
          dateTime={dateTime}
          markNotificationRead={markNotificationRead}
          loading={loading}
          onRefresh={refreshNotifications}
        />
      );
    }

    if (["sales", "checkout"].includes(activeId)) {
      return (
        <PosCheckoutSection
          posInventoryRows={posInventoryRows}
          filteredPosInventory={filteredPosInventory}
          unreadNotificationsCount={unreadNotificationsCount}
          posSearch={posSearch}
          setPosSearch={setPosSearch}
          setPosPage={setPosPage}
          posCategory={posCategory}
          setPosCategory={setPosCategory}
          posCategories={posCategories}
          pagedPosInventory={pagedPosInventory}
          selectedProductId={selectedProductId}
          setSelectedProductId={setSelectedProductId}
          addProductToCart={addProductToCart}
          loading={loading}
          PaginationControls={PaginationControls}
          safePosPage={safePosPage}
          posTotalPages={posTotalPages}
          selectedProductRow={selectedProductRow}
          requestWarehouseForPosProduct={requestWarehouseForPosProduct}
          posCart={posCart}
          setActiveId={setActiveId}
          selectedCustomerId={selectedCustomerId}
          setSelectedCustomerId={setSelectedCustomerId}
          customers={customers}
          getCustomerLabel={getCustomerLabel}
          selectedCustomer={selectedCustomer}
          getCustomerContact={getCustomerContact}
          promoInput={promoInput}
          setPromoInput={setPromoInput}
          applyPromoCode={applyPromoCode}
          promoCode={promoCode}
          setPromoCode={setPromoCode}
          appliedPromotion={appliedPromotion}
          updateCartQuantity={updateCartQuantity}
          posSaleForm={posSaleForm}
          setPosSaleForm={setPosSaleForm}
          cashReceived={cashReceived}
          updateCashReceived={updateCashReceived}
          cashChange={cashChange}
          cashShortage={cashShortage}
          posCartSubtotal={posCartSubtotal}
          promoDiscount={promoDiscount}
          posCartTotal={posCartTotal}
          submitPosSale={submitPosSale}
          myPosOrders={myPosOrders}
          lastInvoiceOrderId={lastInvoiceOrderId}
          selectedOrder={selectedOrder}
          printInvoice={printInvoice}
          exportInvoice={exportInvoice}
        />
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
      const otherTitles = {
        inbound: "Phiếu nhập kho",
        approvals: "Phê duyệt yêu cầu"
      };

      if (activeId === "inbound") {
        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Tạo phiếu nhập kho</h2><p>Nhập hàng từ nhà cung cấp vào kho chi nhánh.</p></div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Kho nhập
                  <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  NCC của sản phẩm
                  <div className={styles.inventorySummary}>
                    <span>Nhà cung cấp</span>
                    <strong>
  {(() => {
    const selectedOption =
      procurementProductOptions.find((option) => {
        const optionProductId = String(
          option.productId ||
            option.product?.id ||
            option.id ||
            ""
        );

        return optionProductId === String(importForm.productId || "");
      }) ||
      procurementProductOptionMap.get(String(importForm.productId || ""));

    return (
      selectedOption?.supplierName ||
      selectedOption?.supplier?.name ||
      selectedOption?.product?.supplier?.name ||
      "Chưa gắn NCC"
    );
  })()}
</strong>
                  </div>
                </label>
                <label>
                  Sản phẩm
                  <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
                   {procurementProductOptions.map((option) => {
  const productId = String(
    option.productId ||
      option.product?.id ||
      option.id ||
      ""
  );

  return (
    <option key={productId} value={productId}>
      {option.product?.name || option.name || "Sản phẩm"}
      {option.product?.sku ? ` (${option.product.sku})` : ""}
    </option>
  );
})}
                  </select>
                </label>
                <label>
                  Số lượng
                  <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú
                  <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} />
                </label>
                {!procurementProductOptions.length ? (
                  <div className={styles.emptyBox}>Chưa có sản phẩm khả dụng để tạo phiếu nhập. Cần dữ liệu sản phẩm từ tồn kho hoặc procurement đã có sẵn.</div>
                ) : null}
                <div className={styles.formActions}>
                  <button type="button" onClick={submitImportReceipt} disabled={loading || !procurementProductOptions.length}>Tạo phiếu nhập</button>
                </div>
              </div>
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Yêu cầu nhập đã được duyệt</h2><p>Xác nhận nhập kho cho các procurement request đã được phê duyệt.</p></div>
              </div>
              <div className={styles.listCards}>
                {approvedProcurementRows.map((request) => {
                  const firstItem = request.items?.[0];
                  const isSelected = String(procurementReceiveForm.requestId) === String(request.id);
                  return (
                    <article key={request.id} className={styles.ticketCard}>
                      <div className={styles.ticketTop}>
                        <strong>Yêu cầu #{request.id}</strong>
                        <span>{request.status}</span>
                      </div>
                      <p>{request.warehouse?.branch?.name || "-"} / {request.warehouse?.name || "-"} • {request.items?.length || 0} mặt hàng</p>
                      <div className={styles.ticketMeta}>
                        <span>{request.supplier?.name || "Chưa gắn NCC"}</span>
                        <span>{dateTime(request.bodApprovedAt || request.createdAt)}</span>
                      </div>
                      <div className={styles.formGrid}>
                        <label>
                          Số lượng thực nhập
                          <input
                            type="number"
                            min="1"
                            value={isSelected ? procurementReceiveForm.quantity : firstItem?.quantity || 1}
                            onFocus={() => setProcurementReceiveForm({
                              requestId: String(request.id),
                              quantity: String(firstItem?.quantity || 1),
                              importPrice: String(firstItem?.estimatedImportPrice || 0),
                            })}
                            onChange={(event) => setProcurementReceiveForm((current) => ({ ...current, requestId: String(request.id), quantity: event.target.value }))}
                          />
                        </label>
                        <div className={styles.formActions}>
                          <button type="button" onClick={() => confirmProcurementReceipt(request)} disabled={loading}>Xác nhận nhập kho</button>
                        </div>
                      </div>
                    </article>
                  );
                })}
                {!approvedProcurementRows.length ? <div className={styles.emptyBox}>Chưa có yêu cầu nhập nào chờ warehouse xác nhận.</div> : null}
              </div>
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Lịch sử nhập kho</h2><p>Các phiếu nhập trong phạm vi của bạn.</p></div>
              </div>
              <Table
                rows={importReceipts}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse.branch.name} / ${row.warehouse.name}` },
                  { key: "supplier", label: "NCC", render: (row) => row.supplier.name },
                  { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
                  { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
                ]}
                emptyText="Chưa có phiếu nhập."
              />
            </section>
          </section>
        );
      }

      if (activeId === "approvals") {
        if (canUseOperationsViews && !canUseBodViews) {
          return <OperationsApprovalsSectionV2 transfers={transfers} operationsProcurementRows={operationsProcurementRows} notifications={notifications} operationsFaultyRows={operationsFaultyRows} setActiveId={setActiveId} formatCountBadge={formatCountBadge} dateTime={dateTime} Table={Table} loading={loading} updateTransferStatus={updateTransferStatus} updateProcurementStatusAction={updateProcurementStatusAction} getNotificationTitle={getNotificationTitle} getNotificationBody={getNotificationBody} markNotificationRead={markNotificationRead} />;
        }

        if (canUseBodViews && selectedBodProcurement !== undefined) {
          const branchReportLogs = auditLogs
            .filter((item) => String(item.action || "").includes("branch-report"))
            .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
          return (
            <section className={styles.stack}>
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Duyệt yêu cầu nhập từ Operations Manager</h2><p>Xem chi tiết yêu cầu, từ chối nếu chưa hợp lý hoặc chuyển tiếp sang bước tạo đơn NCC bằng chính dữ liệu đã duyệt.</p></div>
                </div>
                <div className={styles.listCards}>
                  {pendingBodProcurementRows.map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      className={`${styles.auditLogRow} ${String(selectedBodProcurement?.id) === String(row.id) ? styles.auditLogRowActive : ""}`}
                      onClick={() => setSelectedBodProcurementId(String(row.id))}
                    >
                      <div className={styles.auditLogRowTop}>
                        <strong>Yêu cầu #{row.id}</strong>
                        <span>{row.status}</span>
                      </div>
                      <p>{row.warehouse?.branch?.name || "-"} / {row.warehouse?.name || "-"} • {row.requester?.fullName || "-"}</p>
                      <div className={styles.ticketMeta}>
                        <span>{row.supplier?.name || "Chưa gắn NCC"}</span>
                        <span>{row.items?.length || 0} mặt hàng</span>
                        <span>{dateTime(row.createdAt)}</span>
                      </div>
                    </button>
                  ))}
                  {!pendingBodProcurementRows.length ? <div className={styles.emptyBox}>Chưa có yêu cầu nhập hàng nào chờ điều hành phê duyệt.</div> : null}
                </div>
              </section>

              {selectedBodProcurement ? (
                <section className={styles.panel}>
                  <div className={styles.panelHeader}>
                    <div><h2>Chi tiết yêu cầu #{selectedBodProcurement.id}</h2><p>Sau khi kiểm tra xong, có thể từ chối hoặc chuyển sang bước tạo phiếu nhập NCC đã điền sẵn dữ liệu.</p></div>
                  </div>
                  <div className={styles.auditLogDetail}>
                    <div className={styles.orderDetailGrid}>
                      <div className={styles.orderDetailBlock}>
                        <span>Kho yêu cầu</span>
                        <strong>{selectedBodProcurement.warehouse?.branch?.name || "-"}</strong>
                        <p>{selectedBodProcurement.warehouse?.name || "-"}</p>
                      </div>
                      <div className={styles.orderDetailBlock}>
                        <span>Người tạo</span>
                        <strong>{selectedBodProcurement.requester?.fullName || "-"}</strong>
                        <p>{selectedBodProcurement.requester?.email || "-"}</p>
                      </div>
                      <div className={styles.orderDetailBlock}>
                        <span>Nhà cung cấp</span>
                        <strong>{selectedBodProcurement.supplier?.name || "Chưa gắn NCC"}</strong>
                        <p>{dateTime(selectedBodProcurement.createdAt)}</p>
                      </div>
                    </div>
                    <div className={styles.auditLogDetailBlock}>
                      <span>Mặt hàng yêu cầu</span>
                      <div className={styles.listCards}>
                        {(selectedBodProcurement.items || []).map((item, index) => (
                          <article key={`${selectedBodProcurement.id}-${item.product?.id || index}`} className={styles.ticketCard}>
                            <div className={styles.ticketTop}>
                              <strong>{item.product?.name || "Sản phẩm"}</strong>
                              <span>SL {item.quantity || 0}</span>
                            </div>
                            <p>{item.product?.sku || "Chưa có SKU"}</p>
                          </article>
                        ))}
                      </div>
                    </div>
                    <div className={styles.auditLogDetailBlock}>
                      <span>Ghi chú yêu cầu</span>
                      <p>{selectedBodProcurement.note || "Không có ghi chú."}</p>
                    </div>
                    <div className={styles.ticketActions}>
                      <button type="button" onClick={() => updateProcurementStatusAction(selectedBodProcurement.id, "REJECTED", `Đã từ chối yêu cầu nhập #${selectedBodProcurement.id}.`)} disabled={loading}>Từ chối yêu cầu</button>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateProcurementStatusAction(selectedBodProcurement.id, "BOD_APPROVED", `Đã duyệt yêu cầu nhập #${selectedBodProcurement.id}.`);
                          const firstItem = selectedBodProcurement.items?.[0];
                          setImportForm((current) => ({
                            ...current,
                            warehouseId: String(selectedBodProcurement.warehouse?.id || current.warehouseId || ""),
                            supplierId: String(selectedBodProcurement.supplier?.id || current.supplierId || ""),
                            productId: String(firstItem?.product?.id || current.productId || ""),
                            quantity: String(firstItem?.quantity || current.quantity || "1"),
                            note: selectedBodProcurement.note || current.note || "",
                          }));
                          setActiveId("operations");
                        }}
                        disabled={loading}
                      >
                        Duyệt và tạo đơn NCC
                      </button>
                    </div>
                    <div className={styles.emptyBox}>Bước tiếp theo: sau khi bấm &quot;Duyệt và tạo đơn NCC&quot;, hệ thống chuyển sang màn tạo phiếu nhập NCC với dữ liệu đã điền sẵn để tiếp tục xử lý.</div>
                  </div>
                </section>
              ) : null}

              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Báo cáo tổng hợp từ manager</h2><p>Các báo cáo và đề xuất gửi lên được tổng hợp trong lịch sử để điều hành rà soát lại quyết định.</p></div>
                </div>
                <div className={styles.listCards}>
                  {branchReportLogs.map((item) => (
                    <article key={item.id} className={styles.ticketCard}>
                      <div className={styles.ticketTop}>
                        <strong>{item.description || "Báo cáo manager"}</strong>
                        <span>{item.user?.email || "-"}</span>
                      </div>
                      <p>{item.action}</p>
                      <div className={styles.ticketMeta}>
                        <span>{dateTime(item.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                  {!branchReportLogs.length ? <div className={styles.emptyBox}>Chưa có báo cáo manager nào được ghi nhận.</div> : null}
                </div>
              </section>
            </section>
          );
        }

        if (canUseBodViews) {
          const pendingBodProcurementRows = procurementRequests
            .filter((item) => String(item.status || "") === "WAITING_BOD_APPROVAL")
            .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
          const branchReportLogs = auditLogs
            .filter((item) => String(item.action || "").includes("branch-report"))
            .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
          return (
            <section className={styles.stack}>
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Duyệt yêu cầu nhập từ Operations Manager</h2><p>Phê duyệt hoặc từ chối các procurement đã được chuyển lên cấp điều hành.</p></div>
                </div>
                <Table
                  rows={pendingBodProcurementRows}
                  columns={[
                    { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                    { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                    { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
                    { key: "supplier", label: "NCC", render: (row) => row.supplier?.name || "-" },
                    { key: "items", label: "Mặt hàng", render: (row) => row.items?.map((item) => item.product?.name).filter(Boolean).join(", ") || "-" },
                    {
                      key: "actions",
                      label: "Thao tác",
                      render: (row) => (
                        <div className={styles.inlineActions}>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "BOD_APPROVED", `Đã duyệt yêu cầu nhập #${row.id}.`)} disabled={loading}>Duyệt</button>
                          <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                        </div>
                      ),
                    },
                  ]}
                  emptyText="Chưa có yêu cầu nhập hàng nào chờ điều hành phê duyệt."
                />
              </section>

              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div><h2>Báo cáo tổng hợp từ manager</h2><p>Các báo cáo và đề xuất gửi lên được tổng hợp trong lịch sử để điều hành rà soát lại quyết định.</p></div>
                </div>
                <div className={styles.listCards}>
                  {branchReportLogs.map((item) => (
                    <article key={item.id} className={styles.ticketCard}>
                      <div className={styles.ticketTop}>
                        <strong>{item.description || "Báo cáo manager"}</strong>
                        <span>{item.user?.email || "-"}</span>
                      </div>
                      <p>{item.action}</p>
                      <div className={styles.ticketMeta}>
                        <span>{dateTime(item.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                  {!branchReportLogs.length ? <div className={styles.emptyBox}>Chưa có báo cáo manager nào được ghi nhận.</div> : null}
                </div>
              </section>
            </section>
          );
        }

        return (
          <section className={styles.stack}>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>{otherTitles[activeId]}</h2><p>Duyệt, từ chối hoặc hoàn tất transfer giữa các kho.</p></div>
              </div>
              <Table
                rows={supervisorTransferRows}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
                  { key: "status", label: "Trạng thái" },
                  { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
                  { key: "note", label: "Ghi chú", render: (row) => normalizeVietnameseText(row.note) || "-" },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => {
                      const normalizedStatus = String(row.status || "").toUpperCase();
                      const canApproveTransfer = ["PENDING", "PENDING_SUPERVISOR_APPROVAL", "WAITING_SUPERVISOR_APPROVAL", "REQUESTED"].includes(normalizedStatus);
                      const canCompleteTransfer = ["APPROVED", "READY_TO_TRANSFER", "IN_TRANSIT"].includes(normalizedStatus);

                      return (
                      <div className={styles.inlineActions}>
                        {canApproveTransfer ? (
                          <>
                            <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>Duyệt</button>
                            <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>Từ chối</button>
                          </>
                        ) : null}
                        {canCompleteTransfer ? (
                          <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>Hoàn tất</button>
                        ) : null}
                        {!canApproveTransfer && !canCompleteTransfer ? <span>{normalizedStatus || "-"}</span> : null}
                      </div>
                    );
                    },
                  },
                ]}
                emptyText="Chưa có yêu cầu phê duyệt."
              />
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Duyệt báo cáo chênh lệch kho</h2><p>Xác nhận các báo cáo kiểm kê đã được warehouse gửi lên supervisor.</p></div>
              </div>
              <Table
                rows={pendingStocktakingApprovals}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                  { key: "status", label: "Trạng thái" },
                  { key: "items", label: "Sai lệch", render: (row) => row.items?.filter((item) => Number(item.actualQuantity) !== Number(item.systemQuantity)).length || 0 },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => (
                      <button type="button" onClick={() => approveStocktakingReport(row.id)} disabled={loading}>Duyệt báo cáo</button>
                    ),
                  },
                ]}
                emptyText="Chưa có báo cáo kiểm kê nào chờ duyệt."
              />
            </section>
            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div><h2>Yêu cầu nhập hàng gửi Operations Manager</h2><p>Tạo và duyệt các procurement request ở cấp chi nhánh trước khi chuyển lên Operations Manager.</p></div>
              </div>
              <div className={styles.formGrid}>
                <label>
                  Kho yêu cầu
                  <select value={importForm.warehouseId} onChange={(event) => setImportForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                    {warehouses.map((warehouse) => (
                      <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  NCC của sản phẩm
                  <div className={styles.inventorySummary}>
                    <span>Nhà cung cấp</span>
                    <strong>
  {(() => {
    const selectedOption =
      procurementProductOptions.find((option) => {
        const optionProductId = String(
          option.productId ||
            option.product?.id ||
            option.id ||
            ""
        );

        return optionProductId === String(importForm.productId || "");
      }) ||
      procurementProductOptionMap.get(String(importForm.productId || ""));

    return (
      selectedOption?.supplierName ||
      selectedOption?.supplier?.name ||
      selectedOption?.product?.supplier?.name ||
      "Chưa gắn NCC"
    );
  })()}
</strong>
                  </div>
                </label>
                <label>
                  Sản phẩm
                  <select value={importForm.productId} onChange={(event) => setImportForm((current) => ({ ...current, productId: event.target.value }))}>
                   {procurementProductOptions.map((option) => {
  const productId = String(
    option.productId ||
      option.product?.id ||
      option.id ||
      ""
  );

  return (
    <option key={productId} value={productId}>
      {option.product?.name || option.name || "Sản phẩm"}
      {option.product?.sku ? ` (${option.product.sku})` : ""}
    </option>
  );
})}
                  </select>
                </label>
                <label>
                  Số lượng
                  <input type="number" min="1" value={importForm.quantity} onChange={(event) => setImportForm((current) => ({ ...current, quantity: event.target.value }))} />
                </label>
                <label className={styles.fullSpan}>
                  Ghi chú
                  <textarea value={importForm.note} onChange={(event) => setImportForm((current) => ({ ...current, note: event.target.value }))} />
                </label>
                <div className={styles.formActions}>
                  <button
                    type="button"
                    onClick={submitSupervisorProcurementRequest}
                    disabled={loading}
                  >
                    Tạo yêu cầu nhập hàng
                  </button>
                </div>
              </div>
              <Table
                rows={procurementRequests}
                columns={[
                  { key: "id", label: "Mã", render: (row) => `#${row.id}` },
                  { key: "warehouse", label: "Kho", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
                  { key: "status", label: "Trạng thái" },
                  { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
                  {
                    key: "actions",
                    label: "Thao tác",
                    render: (row) => row.status === "PENDING_SUPERVISOR_APPROVAL" ? (
                      <div className={styles.inlineActions}>
                        <button type="button" onClick={() => updateProcurementStatusAction(row.id, "SUPERVISOR_APPROVED", `Đã duyệt yêu cầu nhập #${row.id}.`)} disabled={loading}>Duyệt</button>
                        <button type="button" onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)} disabled={loading}>Từ chối</button>
                      </div>
                    ) : row.status,
                  },
                ]}
                emptyText="Chưa có yêu cầu nhập hàng."
              />
            </section>
          </section>
        );
      }

      return (
        <section className={styles.stack}>
          <section className={styles.panel}>
            <div className={styles.panelHeader}>
              <div><h2>{otherTitles[activeId]}</h2><p>Chức năng hệ thống.</p></div>
            </div>
            <Table columns={[{ key: "id", label: "Mã" }, { key: "desc", label: "Mô tả" }, { key: "status", label: "Trạng thái" }]} rows={[]} emptyText={`Chưa có dữ liệu: ${otherTitles[activeId]}.`} />
          </section>
        </section>
      );
    }

    return <div className={styles.emptyBox}>Section chưa hỗ trợ.</div>;
}
