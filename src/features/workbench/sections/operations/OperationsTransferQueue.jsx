import { useMemo, useState } from "react";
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
        <section className={supplyStyles.detailPane} aria-label={`Chi tiết phiếu #${selected.id}`}>
          <div className={supplyStyles.detailHeader}>
            <strong>Chi tiết phiếu #{selected.id}</strong>
            <button type="button" onClick={() => setSelectedId("")}>Đóng</button>
          </div>
          <div className={supplyStyles.detailGrid}>
            <div><span>Trạng thái</span><strong>{getTransferStatusLabel(selected.status)}</strong></div>
            <div><span>Kho đi</span><strong>{selected.fromWarehouse?.name || "-"}</strong><p>{selected.fromWarehouse?.branch?.name || "-"}</p></div>
            <div><span>Kho đến</span><strong>{selected.toWarehouse?.name || "-"}</strong><p>{selected.toWarehouse?.branch?.name || "-"}</p></div>
            <div><span>Người yêu cầu</span><strong>{selected.requester?.fullName || "-"}</strong><p>{selected.note || "Không có ghi chú"}</p></div>
          </div>
          <div className={supplyStyles.detailItems}>
            {(selected.items || []).map((item, index) => (
              <div className={supplyStyles.detailItem} key={item.id || index}>
                <strong>{item.product?.name || `Mặt hàng ${index + 1}`}</strong>
                <span>SKU: {item.product?.sku || "-"}</span>
                <span>SL: {item.quantity || 0}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
