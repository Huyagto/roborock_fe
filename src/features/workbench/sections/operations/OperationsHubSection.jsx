import styles from "../../views/RoleWorkbenchPage.module.css";

export default function OperationsHubSection({
  operationsBranchInventoryRows,
  lowStockRows,
  operationsProcurementRows,
  operationsFaultyRows,
  inventorySummaryRows,
  operationsTransferAvailabilityRows,
  importReceipts = [],
  setActiveId,
  formatCountBadge,
}) {
  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Trung tâm vận hành</h2>
            <p>Chia nhỏ từng nghiệp vụ để thao tác nhanh hơn, đỡ rối và dễ quản lý theo từng đầu việc.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <article className={styles.metricCard}>
            <span>Chi nhánh có tồn</span>
            <strong>{operationsBranchInventoryRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>SKU sắp hết hàng</span>
            <strong>{lowStockRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Yêu cầu nhập cần xử lý</span>
            <strong>{operationsProcurementRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Case hàng lỗi</span>
            <strong>{operationsFaultyRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Phiếu nhập đã ghi nhận</span>
            <strong>{importReceipts.length}</strong>
          </article>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("inventory")}>
            <div className={styles.hubActionHead}>
              <strong>Tồn kho tổng</strong>
              <span className={styles.hubActionBadge}>{formatCountBadge(inventorySummaryRows.length) || "0"}</span>
            </div>
            <span>Xem tồn toàn hệ thống, chi tiết SKU và lịch sử biến động.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("branchInventory")}>
            <div className={styles.hubActionHead}>
              <strong>Tồn kho chi nhánh</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeCool}`}>{formatCountBadge(operationsBranchInventoryRows.length) || "0"}</span>
            </div>
            <span>Tách riêng màn tổng hợp tồn theo từng chi nhánh để dễ theo dõi.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("stockAlerts")}>
            <div className={styles.hubActionHead}>
              <strong>Cảnh báo hết hàng</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(lowStockRows.length) || "0"}</span>
            </div>
            <span>Gom SKU sắp hết và SKU chậm luân chuyển vào một nơi riêng.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("transferHub")}>
            <div className={styles.hubActionHead}>
              <strong>Điều phối kho</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(operationsTransferAvailabilityRows.length) || "0"}</span>
            </div>
            <span>Tạo yêu cầu chuyển kho và xem chi nhánh nào còn hàng để điều phối.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("procurementOps")}>
            <div className={styles.hubActionHead}>
              <strong>Yêu cầu nhập</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(operationsProcurementRows.length) || "0"}</span>
            </div>
            <span>Xử lý yêu cầu từ supervisor và tạo đề xuất nhập gửi BOD.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("faultyOps")}>
            <div className={styles.hubActionHead}>
              <strong>Hàng lỗi</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(operationsFaultyRows.length) || "0"}</span>
            </div>
            <span>Theo dõi các case hàng lỗi và tạo escalation lên BOD khi cần.</span>
          </button>
        </div>
      </section>
    </section>
  );
}

