import { useMemo, useState } from "react";
import styles from "../../views/RoleWorkbenchPage.module.css";

function buildRevenueSummary(operationsBranchRevenueRows) {
  return operationsBranchRevenueRows.reduce(
    (accumulator, row) => {
      accumulator.posRevenue += Number(row.posRevenue || 0);
      accumulator.onlineRevenue += Number(row.onlineRevenue || 0);
      accumulator.totalRevenue += Number(row.totalRevenue || 0);
      accumulator.totalOrders += Number(row.totalOrders || 0);
      return accumulator;
    },
    { posRevenue: 0, onlineRevenue: 0, totalRevenue: 0, totalOrders: 0 },
  );
}

export default function OperationsOverviewSection({
  activeId,
  overview,
  MetricGrid,
  operationsBranchRevenueRows,
  operationsOrderStatusRows,
  transfers,
  notifications,
  setActiveId,
  formatCountBadge,
  lowStockRows,
  operationsSlowMovingRows,
  operationsProcurementRows,
  money,
  Table,
  reportRevenueByDayRows,
  reportRevenueByMonthRows,
  reportRevenueByYearRows,
}) {
  const pendingTransferRows = transfers.filter((row) => String(row.status || "") === "APPROVED");
  const unreadNotifications = notifications.filter((item) => !item.readAt && item.isRead !== true);
  const revenueSummary = buildRevenueSummary(operationsBranchRevenueRows);
  const normalizedOverview = {
    ...(overview || {}),
    posRevenue: revenueSummary.posRevenue,
    onlineRevenue: revenueSummary.onlineRevenue,
    totalRevenue: revenueSummary.totalRevenue,
  };

  if (activeId === "reports") {
    return (
      <section className={styles.stack}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>BÃ¡o cÃ¡o váº­n hÃ nh</h2>
              <p>Giá»¯ láº¡i pháº§n doanh thu quan trá»ng nháº¥t theo ngÃ y, thÃ¡ng vÃ  nÄƒm Ä‘á»ƒ Ä‘á»c nhanh.</p>
            </div>
          </div>
          {overview ? <MetricGrid overview={normalizedOverview} /> : <div className={styles.emptyBox}>ChÆ°a cÃ³ tá»•ng quan váº­n hÃ nh.</div>}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Doanh thu theo ngÃ y</h2>
              <p>14 ngÃ y gáº§n nháº¥t trÃªn toÃ n pháº¡m vi váº­n hÃ nh hiá»‡n táº¡i.</p>
            </div>
          </div>
          <Table
            rows={reportRevenueByDayRows}
            columns={[
              { key: "periodLabel", label: "NgÃ y" },
              { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
              { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
              { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
              { key: "totalOrders", label: "Tá»•ng Ä‘Æ¡n" },
            ]}
            emptyText="ChÆ°a cÃ³ doanh thu theo ngÃ y."
          />
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Doanh thu theo thÃ¡ng</h2>
              <p>12 thÃ¡ng gáº§n nháº¥t Ä‘á»ƒ nhÃ¬n xu hÆ°á»›ng tÄƒng giáº£m.</p>
            </div>
          </div>
          <Table
            rows={reportRevenueByMonthRows}
            columns={[
              { key: "periodLabel", label: "ThÃ¡ng" },
              { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
              { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
              { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
              { key: "totalOrders", label: "Tá»•ng Ä‘Æ¡n" },
            ]}
            emptyText="ChÆ°a cÃ³ doanh thu theo thÃ¡ng."
          />
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Doanh thu theo nÄƒm</h2>
              <p>TÃ³m táº¯t doanh thu dÃ i háº¡n toÃ n há»‡ thá»‘ng.</p>
            </div>
          </div>
          <Table
            rows={reportRevenueByYearRows}
            columns={[
              { key: "periodLabel", label: "NÄƒm" },
              { key: "totalRevenue", label: "Doanh thu", render: (row) => money(row.totalRevenue) },
              { key: "posRevenue", label: "POS", render: (row) => money(row.posRevenue) },
              { key: "onlineRevenue", label: "Online", render: (row) => money(row.onlineRevenue) },
              { key: "totalOrders", label: "Tá»•ng Ä‘Æ¡n" },
            ]}
            emptyText="ChÆ°a cÃ³ doanh thu theo nÄƒm."
          />
        </section>
      </section>
    );
  }

  return (
    <section className={styles.stack}>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Dashboard váº­n hÃ nh</h2>
            <p>Theo dÃµi doanh thu toÃ n há»‡ thá»‘ng, hiá»‡u suáº¥t chi nhÃ¡nh, sá»‘ Ä‘Æ¡n vÃ  tÃ­n hiá»‡u Ä‘iá»u phá»‘i tá»“n kho.</p>
          </div>
        </div>
        {overview ? <MetricGrid overview={normalizedOverview} /> : <div className={styles.emptyBox}>ChÆ°a cÃ³ tá»•ng quan váº­n hÃ nh.</div>}
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>TÃ³m táº¯t cÃ¹ng nguá»“n sá»‘ liá»‡u</h2>
            <p>CÃ¡c chá»‰ sá»‘ dÆ°á»›i Ä‘Ã¢y dÃ¹ng cÃ¹ng dá»¯ liá»‡u vá»›i báº£ng bÃ¡o cÃ¡o doanh thu Ä‘á»ƒ trÃ¡nh lá»‡ch sá»‘ trong cÃ¹ng trang.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <article className={styles.metricCard}>
            <span>Tá»•ng doanh thu</span>
            <strong>{money(revenueSummary.totalRevenue)}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Doanh thu POS</span>
            <strong>{money(revenueSummary.posRevenue)}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Doanh thu online</span>
            <strong>{money(revenueSummary.onlineRevenue)}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Tá»•ng Ä‘Æ¡n hÃ ng</span>
            <strong>{revenueSummary.totalOrders}</strong>
          </article>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>TÃ³m táº¯t váº­n hÃ nh</h2>
            <p>Giá»¯ láº¡i cÃ¡c tÃ­n hiá»‡u chÃ­nh Ä‘á»ƒ tá»« bÃ¡o cÃ¡o cÃ³ thá»ƒ Ä‘i nhanh sang Ä‘Ãºng mÃ n nghiá»‡p vá»¥ cáº§n xá»­ lÃ½.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <article className={styles.metricCard}>
            <span>Chi nhÃ¡nh cÃ³ doanh thu</span>
            <strong>{operationsBranchRevenueRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Tráº¡ng thÃ¡i Ä‘Æ¡n Ä‘ang theo dÃµi</span>
            <strong>{operationsOrderStatusRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Transfer chá» hoÃ n táº¥t</span>
            <strong>{pendingTransferRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>ThÃ´ng bÃ¡o chÆ°a Ä‘á»c</span>
            <strong>{unreadNotifications.length}</strong>
          </article>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lá»‘i táº¯t thao tÃ¡c</h2>
            <p>Tá»« bÃ¡o cÃ¡o cÃ³ thá»ƒ chuyá»ƒn ngay sang Ä‘Ãºng khu xá»­ lÃ½ thay vÃ¬ cuá»™n trong má»™t mÃ n quÃ¡ dÃ i.</p>
          </div>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("stockAlerts")}>
            <div className={styles.hubActionHead}>
              <strong>Cáº£nh bÃ¡o tá»“n</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>{formatCountBadge(lowStockRows.length + operationsSlowMovingRows.length) || "0"}</span>
            </div>
            <span>Má»Ÿ danh sÃ¡ch SKU sáº¯p háº¿t vÃ  SKU cháº­m luÃ¢n chuyá»ƒn.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("procurementOps")}>
            <div className={styles.hubActionHead}>
              <strong>YÃªu cáº§u nháº­p</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(operationsProcurementRows.length) || "0"}</span>
            </div>
            <span>Äi tá»›i khu duyá»‡t yÃªu cáº§u nháº­p vÃ  táº¡o Ä‘á» xuáº¥t gá»­i BOD.</span>
          </button>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("approvals")}>
            <div className={styles.hubActionHead}>
              <strong>PhÃª duyá»‡t</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>{formatCountBadge(pendingTransferRows.length + unreadNotifications.length) || "0"}</span>
            </div>
            <span>Má»Ÿ trung tÃ¢m cÃ¡c viá»‡c Ä‘ang chá» ops xÃ¡c nháº­n hoáº·c pháº£n há»“i.</span>
          </button>
        </div>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Xem nhanh sá»‘ liá»‡u</h2>
            <p>Preview ngáº¯n Ä‘á»ƒ nhÃ¬n nhanh top chi nhÃ¡nh trÆ°á»›c khi vÃ o mÃ n chi tiáº¿t.</p>
          </div>
        </div>
        <Table
          rows={operationsBranchRevenueRows.slice(0, 5)}
          columns={[
            { key: "branchName", label: "Chi nhÃ¡nh" },
            { key: "totalRevenue", label: "Tá»•ng doanh thu", render: (row) => money(row.totalRevenue) },
            { key: "totalOrders", label: "Tá»•ng Ä‘Æ¡n" },
            { key: "avgOrderValue", label: "TB / Ä‘Æ¡n", render: (row) => money(row.avgOrderValue) },
          ]}
          emptyText="ChÆ°a cÃ³ dá»¯ liá»‡u doanh thu theo chi nhÃ¡nh."
        />
      </section>
    </section>
  );
}
