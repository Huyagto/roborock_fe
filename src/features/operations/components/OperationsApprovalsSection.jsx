import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { BellDot } from "lucide-react";
import StocktakingDetailModal from "@/features/inventory/ui/StocktakingDetailModal";
import { getStocktakingStatusLabel } from "@/shared/lib/operationalStatusLabels";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

const VIEWS = ["overview", "transfers", "procurement", "stocktake", "notifications"];

function canShowUnread(item) {
  return !item.readAt && item.isRead !== true;
}

function getNotificationRoute(item, getNotificationTitle, getNotificationBody) {
  if (String(item?.entityType || "").toUpperCase() === "STOCKTAKING") {
    return {
      view: "stocktake",
      stocktakingId: item.entityId,
      label: "Mở kiểm kê",
    };
  }

  const text = `${getNotificationTitle(item) || ""} ${getNotificationBody(item) || ""}`.toLowerCase();

  if (text.includes("transfer") || text.includes("dieu phoi") || text.includes("điều phối") || text.includes("chuyen kho") || text.includes("chuyển kho")) {
    return { id: "transferHub", label: "Mở cung ứng" };
  }

  if (text.includes("procurement") || text.includes("yeu cau nhap") || text.includes("yêu cầu nhập") || text.includes("nhap hang") || text.includes("nhập hàng") || text.includes("bod")) {
    return { id: "transferHub", label: "Mở cung ứng" };
  }

  if (text.includes("faulty") || text.includes("hang loi") || text.includes("hàng lỗi") || text.includes("bao hanh") || text.includes("bảo hành") || text.includes("loi") || text.includes("lỗi")) {
    return { id: "faultyOps", label: "Mở hàng lỗi" };
  }

  if (text.includes("ton kho") || text.includes("tồn kho") || text.includes("sku") || text.includes("canh bao ton") || text.includes("cảnh báo tồn")) {
    return { id: "inventory", label: "Mở tồn kho" };
  }

  return { id: "operations", label: "Mở tổng quan OPS" };
}

export default function OperationsApprovalsSection({
  transfers,
  operationsProcurementRows,
  notifications,
  operationsFaultyRows,
  setActiveId,
  formatCountBadge,
  dateTime,
  Table,
  loading,
  updateTransferStatus,
  updateProcurementStatusAction,
  getNotificationTitle,
  getNotificationBody,
  markNotificationRead,
  pendingStocktakingApprovals,
  setError,
  setMessage,
  setStocktakings,
}) {
  const searchParams = useSearchParams();
  const [view, setView] = useTaskView(VIEWS, "overview");
  const [selectedStocktakingId, setSelectedStocktakingId] = useState(
    () => searchParams.get("stocktakingId") || null,
  );
  const pendingTransferRows = transfers.filter((row) =>
    ["APPROVED", "SOURCE_WAREHOUSE_PICKING", "IN_TRANSIT", "DISCREPANCY_REPORTED"].includes(String(row.status || "").toUpperCase()),
  );

  const actionableProcurementRows = operationsProcurementRows.filter((row) =>
    ["SUPERVISOR_APPROVED", "OPS_REVIEWING"].includes(String(row.status || "").toUpperCase()),
  );

  const unreadNotifications = notifications.filter(canShowUnread);

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Nhóm việc Operations"
        items={[
          { id: "overview", label: "Tổng quan" },
          { id: "transfers", label: `Chuyển kho (${pendingTransferRows.length})` },
          { id: "procurement", label: `Yêu cầu nhập (${actionableProcurementRows.length})` },
          { id: "stocktake", label: `Kiểm kê (${pendingStocktakingApprovals.length})` },
          { id: "notifications", label: `Thông báo (${unreadNotifications.length})` },
        ]}
        onSelect={setView}
      />

      {view === "overview" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Trung tâm chờ xử lý</h2>
            <p>Giữ lại đúng các đầu việc OPS còn thao tác được thay vì chỉ xem thông báo.</p>
          </div>
        </div>
        <div className={styles.metricGrid}>
          <article className={styles.metricCard}>
            <span>Transfer chờ hoàn tất</span>
            <strong>{pendingTransferRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Yêu cầu nhập cần quyết định</span>
            <strong>{actionableProcurementRows.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Thông báo chưa đọc</span>
            <strong>{unreadNotifications.length}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Kiểm kê chờ xử lý</span>
            <strong>{pendingStocktakingApprovals.length}</strong>
          </article>
        </div>
      </section> : null}

      {view === "stocktake" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Chênh lệch kiểm kê chờ xử lý</h2>
            <p>Mở chi tiết để xác nhận hoặc yêu cầu Warehouse đếm lại từng mặt hàng.</p>
          </div>
        </div>
        <Table
          rows={pendingStocktakingApprovals}
          columns={[
            {
              key: "id",
              label: "Mã phiếu",
              render: (row) => row.code || `KK-${String(row.id).padStart(6, "0")}`,
            },
            {
              key: "warehouse",
              label: "Kho",
              render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}`,
            },
            {
              key: "status",
              label: "Trạng thái",
              render: (row) => getStocktakingStatusLabel(row.status),
            },
            {
              key: "pending",
              label: "Chờ xử lý",
              render: (row) => row.summary?.pendingReviewItems || 0,
            },
            {
              key: "createdAt",
              label: "Tạo lúc",
              render: (row) => dateTime(row.createdAt),
            },
            {
              key: "actions",
              label: "Chi tiết",
              render: (row) => (
                <ViewDetailsButton
                  label={`Xem chênh lệch ${row.code || `phiếu #${row.id}`}`}
                  onClick={() => setSelectedStocktakingId(row.id)}
                  disabled={loading}
                />
              ),
            },
          ]}
          emptyText="Không có chênh lệch kiểm kê cần xử lý."
        />
      </section> : null}

      {view === "transfers" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Transfer chờ xác nhận</h2>
            <p>Theo dõi tiến độ chuyển kho; mở Cung ứng để xem thông tin điều phối chi tiết.</p>
          </div>
        </div>
        <Table
          rows={pendingTransferRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            {
              key: "route",
              label: "Tuyến",
              render: (row) => `${row.fromWarehouse?.branch?.name || "-"} -> ${row.toWarehouse?.branch?.name || "-"}`,
            },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => `${row.items?.length || 0} item` },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {["APPROVED", "SOURCE_WAREHOUSE_PICKING"].includes(row.status) ? <button type="button" onClick={() => updateTransferStatus(row.id, "CANCELLED")} disabled={loading}>Hủy và trả tồn giữ</button> : null}
                  <button type="button" onClick={() => setActiveId("transferHub")}>Mở cung ứng</button>
                </div>
              ),
            },
          ]}
          emptyText="Chưa có transfer nào đang chờ OPS xác nhận."
        />
        {!pendingTransferRows.length ? (
          <div className={styles.formActions}>
            <button type="button" onClick={() => setActiveId("transferHub")}>
              Mở cung ứng
            </button>
          </div>
        ) : null}
      </section> : null}

      {view === "procurement" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Yêu cầu nhập đang chờ OPS</h2>
            <p>OPS có thể nhận xử lý, trình BOD hoặc từ chối trực tiếp ngay tại đây.</p>
          </div>
        </div>
        <Table
          rows={actionableProcurementRows}
          columns={[
            { key: "id", label: "Mã", render: (row) => `#${row.id}` },
            {
              key: "warehouse",
              label: "Kho yêu cầu",
              render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}`,
            },
            { key: "requester", label: "Người tạo", render: (row) => row.requester?.fullName || "-" },
            { key: "status", label: "Trạng thái" },
            { key: "items", label: "Mặt hàng", render: (row) => row.items?.length || 0 },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => {
                const normalizedStatus = String(row.status || "").toUpperCase();

                return (
                  <div className={styles.inlineActions}>
                    {normalizedStatus === "SUPERVISOR_APPROVED" ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateProcurementStatusAction(row.id, "OPS_REVIEWING", `Đã nhận xử lý yêu cầu nhập #${row.id}.`)
                        }
                        disabled={loading}
                      >
                        Nhận xử lý
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setActiveId("transferHub")}
                      disabled={loading}
                    >
                      Kiểm tra nguồn
                    </button>
                    <button
                      type="button"
                      onClick={() => updateProcurementStatusAction(row.id, "REJECTED", `Đã từ chối yêu cầu nhập #${row.id}.`)}
                      disabled={loading}
                    >
                      Từ chối
                    </button>
                  </div>
                );
              },
            },
          ]}
          emptyText="Chưa có yêu cầu nhập nào đang chờ OPS quyết định."
        />
        {!actionableProcurementRows.length ? (
          <div className={styles.formActions}>
            <button type="button" onClick={() => setActiveId("transferHub")}>
              Mở cung ứng
            </button>
          </div>
        ) : null}
      </section> : null}

      {view === "overview" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Đi tới khu thao tác chi tiết</h2>
            <p>Màn này giữ ngắn, khi cần xử lý sâu có thể mở đúng khu nghiệp vụ.</p>
          </div>
        </div>
        <div className={styles.hubActionGrid}>
          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("transferHub")}>
            <div className={styles.hubActionHead}>
              <strong>Cung ứng</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeWarn}`}>
                {formatCountBadge(pendingTransferRows.length + actionableProcurementRows.length) || "0"}
              </span>
            </div>
            <span>Xử lý yêu cầu nhập và theo dõi chuyển kho ở hai tab riêng.</span>
          </button>

          <button type="button" className={styles.hubActionCard} onClick={() => setActiveId("faultyOps")}>
            <div className={styles.hubActionHead}>
              <strong>Hàng lỗi</strong>
              <span className={`${styles.hubActionBadge} ${styles.hubActionBadgeHot}`}>
                {formatCountBadge(operationsFaultyRows.length) || "0"}
              </span>
            </div>
            <span>Mở khu escalation hàng lỗi để đánh giá và đẩy quyết định tiếp theo.</span>
          </button>
        </div>
      </section> : null}

      {view === "notifications" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Thông báo mới nhất</h2>
            <p>Ngoài đánh dấu đã đọc, mỗi thông báo giờ đều có lối mở nhanh sang đúng khu xử lý.</p>
          </div>
        </div>
        <div className={styles.notificationListPanel}>
          {notifications.slice(0, 6).map((item) => {
            const route = getNotificationRoute(item, getNotificationTitle, getNotificationBody);

            return (
              <article
                key={item.id}
                className={`${styles.notificationCard} ${canShowUnread(item) ? styles.notificationCardUnread : ""}`}
              >
                <div className={styles.notificationCardHeader}>
                  <div>
                    <strong>{getNotificationTitle(item)}</strong>
                    <span>{item.actor?.fullName || item.sender?.fullName || "Hệ thống"}</span>
                  </div>
                  {canShowUnread(item) ? <BellDot size={16} strokeWidth={2} /> : null}
                </div>

                <p>{getNotificationBody(item) || "Thông báo điều phối chưa có mô tả chi tiết."}</p>

                <div className={styles.ticketMeta}>
                  <span>{dateTime(item.createdAt)}</span>
                  {!canShowUnread(item) ? <span>Đã đọc</span> : null}
                </div>

                <div className={styles.ticketActions}>
                  <button type="button" onClick={() => {
                    if (route.stocktakingId) {
                      setView(route.view);
                      setSelectedStocktakingId(route.stocktakingId);
                      return;
                    }
                    setActiveId(route.id);
                  }}>
                    {route.label}
                  </button>
                  {canShowUnread(item) ? (
                    <button type="button" onClick={() => markNotificationRead(item.id)} disabled={loading}>
                      Đánh dấu đã đọc
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
          {!notifications.length ? <div className={styles.emptyBox}>Chưa có thông báo vận hành nào.</div> : null}
        </div>
      </section> : null}

      {selectedStocktakingId ? (
        <StocktakingDetailModal
          stocktakingId={selectedStocktakingId}
          canReview
          dateTime={dateTime}
          onClose={() => setSelectedStocktakingId(null)}
          onStocktakingChange={(updated) => setStocktakings((current) => (
            current.map((row) => Number(row.id) === Number(updated.id) ? updated : row)
          ))}
          setError={setError}
          setMessage={setMessage}
        />
      ) : null}
    </section>
  );
}
