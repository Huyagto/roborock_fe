import { useEffect, useMemo, useState } from "react";
import { getTransferStatusLabel } from "@/features/workbench/domain/statusLabels";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import supplyStyles from "./SupplyWorkspace.module.css";

const PAGE_SIZE = 8;
const TERMINAL_STATUSES = new Set(["COMPLETED", "REJECTED", "CANCELLED"]);

export default function OperationsTransferQueue({
  transfers,
  Table,
  PaginationControls,
  dateTime,
  loading,
  updateTransferStatus,
  onCreate,
}) {
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const rows = useMemo(
    () => [...(transfers || [])].sort(
      (left, right) =>
        new Date(right.updatedAt || right.createdAt || 0)
        - new Date(left.updatedAt || left.createdAt || 0),
    ),
    [transfers],
  );
  const activeRows = rows.filter((row) => !TERMINAL_STATUSES.has(row.status));
  const historyCount = rows.length - activeRows.length;
  const visibleRows = showHistory ? rows : activeRows;
  const totalPages = Math.max(1, Math.ceil(visibleRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedRows = visibleRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const selected = rows.find((row) => String(row.id) === String(selectedId)) || null;

  useEffect(() => {
    if (!selected) return undefined;

    const handleEscape = (event) => {
      if (event.key === "Escape") setSelectedId("");
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [selected]);

  function toggleHistory() {
    setShowHistory((current) => !current);
    setSelectedId("");
    setPage(1);
  }

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2>Tiến độ chuyển kho</h2>
          <p>Các phiếu được tạo từ yêu cầu cung ứng · {activeRows.length} đang xử lý · {historyCount} đã kết thúc.</p>
        </div>
        <div className={supplyStyles.headerActions}>
          {historyCount ? (
            <button type="button" aria-pressed={showHistory} onClick={toggleHistory}>
              {showHistory ? "Chỉ xem đang xử lý" : "Xem cả lịch sử"}
            </button>
          ) : null}
          {onCreate ? <button type="button" onClick={onCreate}>Tạo điều phối</button> : null}
        </div>
      </div>

      <Table
        rows={pagedRows}
        columns={[
          { key: "id", label: "Mã", render: (row) => `#${row.id}` },
          {
            key: "route",
            label: "Tuyến",
            render: (row) => `${row.fromWarehouse?.branch?.name || "-"} → ${row.toWarehouse?.branch?.name || "-"}`,
          },
          {
            key: "items",
            label: "Mặt hàng",
            render: (row) => `${row.items?.length || 0} dòng · ${row.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) || 0} sản phẩm`,
          },
          { key: "status", label: "Trạng thái", render: (row) => getTransferStatusLabel(row.status) },
          { key: "rejectionReason", label: "Lý do từ chối", render: (row) => row.rejectionReason || "—" },
          { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
          {
            key: "actions",
            label: "Thao tác",
            render: (row) => (
              <div className={styles.inlineActions}>
                <button
                  type="button"
                  aria-expanded={String(row.id) === String(selectedId)}
                  onClick={() => setSelectedId((current) => String(current) === String(row.id) ? "" : String(row.id))}
                >
                  {String(row.id) === String(selectedId) ? "Đóng chi tiết" : "Chi tiết"}
                </button>
                {row.status === "DISPATCHED" ? (
                  <button type="button" disabled={loading} onClick={() => updateTransferStatus(row.id, "IN_TRANSIT")}>
                    Đang vận chuyển
                  </button>
                ) : null}
                {["APPROVED", "SOURCE_WAREHOUSE_PICKING"].includes(row.status) ? (
                  <button type="button" disabled={loading} onClick={() => updateTransferStatus(row.id, "CANCELLED")}>
                    Hủy điều phối
                  </button>
                ) : null}
              </div>
            ),
          },
        ]}
        emptyText={showHistory ? "Chưa có phiếu chuyển kho." : "Không có phiếu điều phối đang chờ xử lý."}
      />
      <PaginationControls
        page={safePage}
        totalPages={totalPages}
        totalItems={visibleRows.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      {selected ? (
        <div className={styles.auditLogModalOverlay} onClick={() => setSelectedId("")} role="presentation">
          <section
            className={styles.auditLogModal}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="operations-transfer-detail-title"
          >
            <div className={styles.panelHeader}>
              <div>
                <h2 id="operations-transfer-detail-title">Chi tiết transfer #{selected.id}</h2>
                <p>
                  {selected.fromWarehouse?.branch?.name || "-"} → {selected.toWarehouse?.branch?.name || "-"}
                </p>
              </div>
              <button
                type="button"
                className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
                onClick={() => setSelectedId("")}
                aria-label={`Đóng chi tiết transfer #${selected.id}`}
              >
                ×
              </button>
            </div>

            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}>
                <span>Trạng thái</span>
                <strong>{getTransferStatusLabel(selected.status)}</strong>
                <p>Transfer #{selected.id}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Tạo lúc</span>
                <strong>{dateTime(selected.createdAt)}</strong>
                <p>{selected.procurementRequest?.id ? `Từ yêu cầu #${selected.procurementRequest.id}` : "Điều phối trực tiếp"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Hoàn tất</span>
                <strong>{selected.completedAt ? dateTime(selected.completedAt) : "Chưa hoàn tất"}</strong>
                <p>{selected.rejectedAt ? `Từ chối lúc ${dateTime(selected.rejectedAt)}` : "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Kho đi</span>
                <strong>{selected.fromWarehouse?.name || "-"}</strong>
                <p>{selected.fromWarehouse?.branch?.name || "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Kho đến</span>
                <strong>{selected.toWarehouse?.name || "-"}</strong>
                <p>{selected.toWarehouse?.branch?.name || "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Người yêu cầu</span>
                <strong>{selected.requester?.fullName || "-"}</strong>
                <p>{selected.requester?.email || "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Người duyệt</span>
                <strong>{selected.approver?.fullName || "Chưa duyệt"}</strong>
                <p>{selected.approvedAt ? dateTime(selected.approvedAt) : "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Nhân viên nhận hàng</span>
                <strong>{selected.receiver?.fullName || "Chưa phân công"}</strong>
                <p>{selected.assignedAt ? dateTime(selected.assignedAt) : "-"}</p>
              </div>
              <div className={styles.orderDetailBlock}>
                <span>Người phân công</span>
                <strong>{selected.assignedBySupervisor?.fullName || "Chưa phân công"}</strong>
                <p>{selected.assignedBySupervisor?.email || "-"}</p>
              </div>
              <div className={`${styles.orderDetailBlock} ${styles.fullSpan}`}>
                <span>Lý do từ chối</span>
                <strong>{selected.rejectionReason || "Không có lý do từ chối"}</strong>
                <p>{selected.rejectedAt ? `Ghi nhận lúc ${dateTime(selected.rejectedAt)}` : "Transfer này chưa bị từ chối."}</p>
              </div>
              <div className={`${styles.orderDetailBlock} ${styles.fullSpan}`}>
                <span>Ghi chú transfer</span>
                <strong>{selected.note || "Không có ghi chú"}</strong>
              </div>
            </div>

            <section className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <h2>Danh sách sản phẩm</h2>
                  <p>Chi tiết số lượng yêu cầu, đã duyệt, đã xuất và đã nhận.</p>
                </div>
              </div>
              <div className={styles.listCards}>
                {(selected.items || []).map((item, index) => (
                  <article className={styles.ticketCard} key={item.id || index}>
                    <div className={styles.ticketTop}>
                      <strong>{item.product?.name || `Mặt hàng ${index + 1}`}</strong>
                      <span>SKU: {item.product?.sku || "-"}</span>
                    </div>
                    <div className={styles.ticketMeta}>
                      <span>Yêu cầu: {item.quantity || 0}</span>
                      <span>Duyệt: {item.approvedQuantity || 0}</span>
                      <span>Đã xuất: {item.dispatchedQuantity || 0}</span>
                      <span>Đã nhận: {item.receivedQuantity || 0}</span>
                      <span>Hư hỏng: {item.damagedQuantity || 0}</span>
                      <span>Thiếu: {item.missingQuantity || 0}</span>
                    </div>
                    {item.discrepancyNote ? <p>{item.discrepancyNote}</p> : null}
                  </article>
                ))}
                {!selected.items?.length ? <div className={styles.emptyBox}>Transfer chưa có sản phẩm.</div> : null}
              </div>
            </section>

            {selected.discrepancies?.length ? (
              <section className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Báo cáo chênh lệch</h2>
                    <p>Các vấn đề đã được ghi nhận trong quá trình nhận hàng.</p>
                  </div>
                </div>
                <div className={styles.listCards}>
                  {selected.discrepancies.map((item) => (
                    <article className={styles.ticketCard} key={item.id}>
                      <div className={styles.ticketTop}>
                        <strong>{item.reason || "Chênh lệch chuyển kho"}</strong>
                        <span>{item.status || "OPEN"}</span>
                      </div>
                      <p>{item.createdAt ? dateTime(item.createdAt) : "-"}</p>
                      {item.resolution ? <p>Kết quả: {item.resolution}</p> : null}
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
          </section>
        </div>
      ) : null}
    </section>
  );
}
