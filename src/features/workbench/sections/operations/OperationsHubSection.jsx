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
            <h2>Trung tÃ¢m váº­n hÃ nh</h2>
            <p>Chia nhá» tá»«ng nghiá»‡p vá»¥ Ä‘á»ƒ thao tÃ¡c nhanh hÆ¡n, Ä‘á»¡ rá»‘i vÃ  dá»… quáº£n lÃ½ theo tá»«ng Ä‘áº§u viá»‡c.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <article className={styles.metricCard}>
            <span>Chi nhÃ¡nh cÃ³ tá»“n</span>
            <strong>{operationsBranchInventoryRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>SKU sáº¯p háº¿t hÃ ng</span>
            <strong>{lowStockRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>YÃªu cáº§u nháº­p cáº§n xá»­ lÃ½</span>
            <strong>{operationsProcurementRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Case hÃ ng lá»—i</span>
            <strong>{operationsFaultyRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Phiáº¿u nháº­p Ä‘Ã£ ghi nháº­n</span>
            <strong>{importReceipts.length}</strong>
          </article>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("inventory")}>
            <div className={styles.hubActionHead}>
              <strong>Tá»“n kho tá»•ng</strong>
              <span className={styles.hubActionBadge}>{formatCountBadge(inventorySummaryRows.length) || "0"}</span>
            </div>
            <span>Xem tá»“n toÃ n há»‡ thá»‘ng, chi tiáº¿t SKU vÃ  lá»‹ch sá»­ biáº¿n Ä‘á»™ng.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("stockAlerts")}>
            <div className={styles.hubActionHead}>
              <strong>Cáº£nh bÃ¡o háº¿t hÃ ng</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(lowStockRows.length) || "0"}</span>
            </div>
            <span>Gom SKU sáº¯p háº¿t vÃ  SKU cháº­m luÃ¢n chuyá»ƒn vÃ o má»™t nÆ¡i riÃªng.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("transferHub")}>
            <div className={styles.hubActionHead}>
              <strong>Äiá»u phá»‘i kho</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(operationsTransferAvailabilityRows.length) || "0"}</span>
            </div>
            <span>Táº¡o yÃªu cáº§u chuyá»ƒn kho vÃ  xem chi nhÃ¡nh nÃ o cÃ²n hÃ ng Ä‘á»ƒ Ä‘iá»u phá»‘i.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("procurementOps")}>
            <div className={styles.hubActionHead}>
              <strong>YÃªu cáº§u nháº­p</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(operationsProcurementRows.length) || "0"}</span>
            </div>
            <span>Xá»­ lÃ½ yÃªu cáº§u tá»« supervisor vÃ  táº¡o Ä‘á» xuáº¥t nháº­p gá»­i BOD.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("faultyOps")}>
            <div className={styles.hubActionHead}>
              <strong>HÃ ng lá»—i</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(operationsFaultyRows.length) || "0"}</span>
            </div>
            <span>Theo dÃµi cÃ¡c case hÃ ng lá»—i vÃ  táº¡o escalation lÃªn BOD khi cáº§n.</span>
          </button>
        </div>
      </section>
    </section>
  );
}
