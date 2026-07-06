import { useMemo, useState } from "react";
import { FileText } from "lucide-react";
import styles from "../../views/RoleWorkbenchPage.module.css";

const TRANSFER_HISTORY_PAGE_SIZE = 10;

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
  const [page, setPage] = useState(1);

  const visibleTransfers = useMemo(
    () => [...(transfers || [])].sort((left, right) => new Date(right.createdAt || 0) - new Date(left.createdAt || 0)),
    [transfers],
  );
  const totalPages = Math.max(1, Math.ceil(visibleTransfers.length / TRANSFER_HISTORY_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedTransfers = visibleTransfers.slice((safePage - 1) * TRANSFER_HISTORY_PAGE_SIZE, safePage * TRANSFER_HISTORY_PAGE_SIZE);

  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          <h2>Danh sách transfer</h2>
          <p>Theo dõi chuyển kho trong phạm vi được truy cập mà không lẫn với yêu cầu lấy hàng đang xử lý.</p>
        </div>
      </div>
      <Table
        rows={pagedTransfers}
        columns={[
          { key: "orderId", label: "Mã đơn", render: (row) => `#${row.orderId || row.id}` },
          { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse.branch.name} -> ${row.toWarehouse.branch.name}` },
          { key: "status", label: "Trạng thái", render: (row) => row.status },
          { key: "items", label: "Mặt hàng", render: (row) => `${row.items.length} item` },
          { key: "createdAt", label: "Tạo lúc", render: (row) => dateTime(row.createdAt) },
          {
            key: "actions",
            label: "Thao tác",
            render: (row) => (
              <div className={styles.inlineActions}>
                <button type="button" className={styles.secondaryActionButton} onClick={() => exportTransferSlip(row)}>
                  <FileText size={14} strokeWidth={2} />
                </button>
                {canApproveTransfer && row.status === "PENDING" ? (
                  <>
                    <button type="button" onClick={() => updateTransferStatus(row.id, "APPROVED")} disabled={loading}>Duyệt</button>
                    <button type="button" onClick={() => updateTransferStatus(row.id, "REJECTED")} disabled={loading}>Từ chối</button>
                  </>
                ) : null}
                {canApproveTransfer && row.status === "APPROVED" ? (
                  <button type="button" onClick={() => updateTransferStatus(row.id, "COMPLETED")} disabled={loading}>Nhận hàng</button>
                ) : null}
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
  );
}
