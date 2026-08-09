import { useMemo, useState } from "react";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import { getTransferStatusLabel } from "@/shared/lib/operationalStatusLabels";
import Modal from "@/shared/ui/overlay/Modal";
import TransferMovementTimeline from "@/features/transfers/ui/TransferMovementTimeline";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

const PAGE_SIZE = 10;

function TransferDetails({ transfer, dateTime, onClose }) {
  return <Modal open onClose={onClose} title={`Chi tiết transfer #${transfer.id}`} description={getTransferStatusLabel(transfer.status)} className={styles.auditLogModal}>
    <div className={styles.auditLogDetail}>
      <div className={styles.orderDetailGrid}>
        <div className={styles.orderDetailBlock}><span>Chi nhánh gửi</span><strong>{transfer.fromWarehouse?.branch?.name || "-"}</strong></div>
        <div className={styles.orderDetailBlock}><span>Chi nhánh nhận</span><strong>{transfer.toWarehouse?.branch?.name || "-"}</strong></div>
        <div className={styles.orderDetailBlock}><span>Người nhận</span><strong>{transfer.receiver?.fullName || "-"}</strong></div>
        <div className={styles.orderDetailBlock}><span>Phân công bởi</span><strong>{transfer.assignedBySupervisor?.fullName || "-"}</strong><p>{transfer.assignedAt ? dateTime(transfer.assignedAt) : ""}</p></div>
      </div>
      <div className={styles.queueItemList}>{(transfer.items || []).map((item) => <div key={item.id} className={styles.queueItemRow}><strong>{item.product?.name || "-"}</strong><span>SKU: {item.product?.sku || "-"}</span><span>Xuất {item.dispatchedQuantity || 0} · nhận {item.receivedQuantity || 0}</span></div>)}</div>
      <section className={styles.ticketCard}>
        <div className={styles.ticketTop}><strong>Lịch sử giao nhận</strong></div>
        <TransferMovementTimeline
          movements={transfer.movements || []}
          dateTime={dateTime}
        />
      </section>
    </div>
  </Modal>;
}

export default function TransferHistorySection({ transfers = [], Table, PaginationControls, dateTime, currentWorkbenchBranchId }) {
  const [filters, setFilters] = useState({ type: "", status: "", from: "", to: "", search: "" });
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const rows = useMemo(() => transfers.filter((row) => {
    const type = String(row.fromWarehouse?.branch?.id || "") === String(currentWorkbenchBranchId) ? "OUTBOUND" : "INBOUND";
    const created = new Date(row.createdAt);
    const text = `${row.id} ${row.fromWarehouse?.branch?.name || ""} ${row.toWarehouse?.branch?.name || ""}`.toLowerCase();
    return (!filters.type || filters.type === type) && (!filters.status || filters.status === row.status) && (!filters.from || created >= new Date(`${filters.from}T00:00:00`)) && (!filters.to || created <= new Date(`${filters.to}T23:59:59`)) && (!filters.search.trim() || text.includes(filters.search.trim().toLowerCase()));
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [currentWorkbenchBranchId, filters, transfers]);
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const selected = rows.find((row) => String(row.id) === selectedId);
  const setFilter = (field, value) => { setFilters((current) => ({ ...current, [field]: value })); setPage(1); };
  const columns = [
    { key: "id", label: "Mã", render: (row) => `#${row.id}` },
    { key: "type", label: "Loại", render: (row) => String(row.fromWarehouse?.branch?.id) === String(currentWorkbenchBranchId) ? "Xuất kho" : "Nhập kho" },
    { key: "route", label: "Tuyến", render: (row) => `${row.fromWarehouse?.branch?.name || "-"} → ${row.toWarehouse?.branch?.name || "-"}` },
    { key: "status", label: "Trạng thái", render: (row) => getTransferStatusLabel(row.status) }, { key: "createdAt", label: "Thời gian", render: (row) => dateTime(row.createdAt) },
    { key: "actions", label: "Chi tiết", render: (row) => <ViewDetailsButton label={`Xem transfer #${row.id}`} onClick={() => setSelectedId(String(row.id))} /> },
  ];

  return <section className={styles.stack}>
    <section className={styles.panel}>
      <div className={styles.panelHeader}><div><h2>Lịch sử xuất nhập kho</h2></div></div>
      <div className={styles.formGrid}>
        <label>Loại giao dịch<select value={filters.type} onChange={(event) => setFilter("type", event.target.value)}><option value="">Tất cả</option><option value="OUTBOUND">Xuất kho</option><option value="INBOUND">Nhập kho</option></select></label>
        <label>Trạng thái<select value={filters.status} onChange={(event) => setFilter("status", event.target.value)}><option value="">Tất cả</option>{[...new Set(transfers.map((row) => row.status))].map((status) => <option key={status} value={status}>{getTransferStatusLabel(status)}</option>)}</select></label>
        <label>Từ ngày<input type="date" value={filters.from} onChange={(event) => setFilter("from", event.target.value)} /></label><label>Đến ngày<input type="date" value={filters.to} onChange={(event) => setFilter("to", event.target.value)} /></label>
        <label className={styles.fullSpan}>Mã yêu cầu hoặc chi nhánh<input value={filters.search} onChange={(event) => setFilter("search", event.target.value)} placeholder="Nhập mã transfer hoặc tên chi nhánh" /></label>
      </div>
      <Table rows={rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)} columns={columns} emptyText="Không có lịch sử phù hợp bộ lọc." />
      <PaginationControls page={safePage} totalPages={totalPages} totalItems={rows.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
    </section>
    {selected ? <TransferDetails transfer={selected} dateTime={dateTime} onClose={() => setSelectedId("")} /> : null}
  </section>;
}
