import { useEffect, useMemo, useState } from "react";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";
import TransferMovementTimeline from "./transfers/TransferMovementTimeline";
import AllocationHistoryPanel from "./transfers/AllocationHistoryPanel";
import AllocationQueuePanel from "./transfers/AllocationQueuePanel";
import TransferExecutionPanel from "./transfers/TransferExecutionPanel";

const TRANSFER_HISTORY_PAGE_SIZE = 10;

function TransferDetailsModal({ transfer, dateTime, exportTransferSlip, onClose }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className={styles.auditLogModalOverlay} onClick={onClose} role="presentation">
      <section
        className={styles.auditLogModal}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="transfer-detail-title"
      >
        <div className={styles.panelHeader}>
          <div>
            <h2 id="transfer-detail-title">Chi tiết chuyển kho #{transfer.id}</h2>
            <p>Kiểm tra kho đi, kho đến, người phụ trách và danh sách sản phẩm trước khi in phiếu.</p>
          </div>
          <button
            type="button"
            className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`}
            onClick={onClose}
            aria-label="Đóng chi tiết chuyển kho"
            autoFocus
          >
            ×
          </button>
        </div>

        <div className={styles.auditLogDetail}>
          <div className={styles.orderDetailGrid}>
            <div className={styles.orderDetailBlock}>
              <span>Mã transfer</span>
              <strong>#{transfer.id}</strong>
              <p>{transfer.status || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Kho đi</span>
              <strong>{transfer.fromWarehouse?.name || "-"}</strong>
              <p>{transfer.fromWarehouse?.branch?.name || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Kho đến</span>
              <strong>{transfer.toWarehouse?.name || "-"}</strong>
              <p>{transfer.toWarehouse?.branch?.name || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Người tạo</span>
              <strong>{transfer.requester?.fullName || "-"}</strong>
              <p>{transfer.requester?.email || "-"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Người duyệt</span>
              <strong>{transfer.approver?.fullName || "-"}</strong>
              <p>{transfer.receiver?.fullName ? `Người nhận: ${transfer.receiver.fullName}` : "Chưa có người nhận"}</p>
            </div>
            <div className={styles.orderDetailBlock}>
              <span>Thời gian</span>
              <strong>{dateTime(transfer.createdAt)}</strong>
              <p>{transfer.completedAt ? `Hoàn tất: ${dateTime(transfer.completedAt)}` : "Chưa hoàn tất"}</p>
            </div>
          </div>

          <div className={styles.ticketCard}>
            <div className={styles.ticketTop}><strong>Ghi chú điều phối</strong></div>
            <p>{transfer.note || "Không có ghi chú."}</p>
          </div>

          <div className={styles.ticketCard}>
            <div className={styles.ticketTop}><strong>Lịch sử giao nhận vật lý</strong></div>
            <TransferMovementTimeline movements={transfer.movements} dateTime={dateTime} />
          </div>

          <div className={styles.ticketCard}>
            <div className={styles.ticketTop}><strong>Danh sách sản phẩm</strong></div>
            {transfer.items?.length ? (
              <div className={styles.queueItemList}>
                {transfer.items.map((item, index) => (
                  <div key={`${transfer.id}-item-${index}`} className={styles.queueItemRow}>
                    <strong>{item.product?.name || `Sản phẩm ${index + 1}`}</strong>
                    <span>SKU: {item.product?.sku || "-"}</span>
                    <span>SL: {item.quantity || 0}</span>
                  </div>
                ))}
              </div>
            ) : <div className={styles.emptyBox}>Transfer này chưa có sản phẩm.</div>}
          </div>

          <div className={styles.formActions}>
            <button type="button" className={styles.secondaryActionButton} onClick={() => exportTransferSlip(transfer)}>
              In phiếu chuyển kho
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function TransferHistorySection({
  transfers,
  Table,
  PaginationControls,
  dateTime,
  exportTransferSlip,
  canApproveTransfer,
  updateTransferStatus,
  loading,
}) {
  const [view, setView] = useTaskView(["transfers", "execution", "allocations"], "transfers");
  const [page, setPage] = useState(1);
  const [selectedTransferId, setSelectedTransferId] = useState("");

  const visibleTransfers = useMemo(
    () => [...(transfers || [])].sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0)),
    [transfers],
  );
  const totalPages = Math.max(1, Math.ceil(visibleTransfers.length / TRANSFER_HISTORY_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedTransfers = visibleTransfers.slice((safePage - 1) * TRANSFER_HISTORY_PAGE_SIZE, safePage * TRANSFER_HISTORY_PAGE_SIZE);

  const selectedTransfer = visibleTransfers.find((item) => String(item.id) === String(selectedTransferId)) || null;

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng chuyển kho"
        items={[
          { id: "transfers", label: `Lịch sử chuyển kho (${visibleTransfers.length})` },
          { id: "execution", label: "Giao nhận thực tế" },
          { id: "allocations", label: "Phân bổ đơn khách" },
        ]}
        onSelect={setView}
      />

      {view === "transfers" ? <>
      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Lịch sử chuyển kho</h2>
            <p>Xem danh sách chuyển kho trong phạm vi được truy cập, mở chi tiết rồi mới in phiếu hoặc xác nhận bước tiếp theo.</p>
          </div>
        </div>
        <Table
          rows={pagedTransfers}
          columns={[
            { key: "orderId", label: "Mã", render: (row) => `#${row.orderId || row.id}` },
            { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse?.branch?.name || "-"} -> ${row.toWarehouse?.branch?.name || "-"}` },
            { key: "status", label: "Trạng thái", render: (row) => row.status },
            { key: "items", label: "Mặt hàng", render: (row) => `${row.items?.length || 0} item` },
            { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
            {
              key: "actions",
              label: "Thao tác",
              render: (row) => (
                <div className={styles.inlineActions}>
                  {canApproveTransfer && row.status === "PENDING" ? (
                    <>
                      <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>Duyệt</button>
                      <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>Từ chối</button>
                    </>
                  ) : null}
                  {canApproveTransfer && row.status === "DISPATCHED" ? <button type="button" onClick={() => updateTransferStatus(row.id, "IN_TRANSIT")} disabled={loading}>Đang vận chuyển</button> : null}
                  {canApproveTransfer && ["APPROVED", "SOURCE_WAREHOUSE_PICKING"].includes(row.status) ? <button type="button" onClick={() => updateTransferStatus(row.id, "CANCELLED")} disabled={loading}>Hủy và trả tồn giữ</button> : null}
                  <ViewDetailsButton
                    label={`Xem chi tiết chuyển kho #${row.id}`}
                    onClick={() => setSelectedTransferId(String(row.id))}
                  />
                </div>
              ),
            },
          ]}
          emptyText="Chưa có transfer."
        />
        <PaginationControls
          page={safePage}
          totalPages={totalPages}
          totalItems={visibleTransfers.length}
          pageSize={TRANSFER_HISTORY_PAGE_SIZE}
          onPageChange={setPage}
        />
      </section>

      </> : null}
      {view === "execution" ? <TransferExecutionPanel transfers={transfers} canPickOutbound loading={loading} onUpdate={updateTransferStatus} /> : null}
      {view === "allocations" ? <>
        <AllocationQueuePanel enabled refreshKey={transfers} />
        <AllocationHistoryPanel dateTime={dateTime} />
      </> : null}
      {selectedTransfer ? (
        <TransferDetailsModal
          transfer={selectedTransfer}
          dateTime={dateTime}
          exportTransferSlip={exportTransferSlip}
          onClose={() => setSelectedTransferId("")}
        />
      ) : null}
    </section>
  );
}
