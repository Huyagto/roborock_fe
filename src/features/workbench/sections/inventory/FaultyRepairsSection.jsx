import { useState } from "react";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

export default function FaultyRepairsSection({
  canCreateRepair,
  faultyForm,
  setFaultyForm,
  warehouses,
  currentInventoryProducts,
  submitFaultyProduct,
  loading,
  faultyProducts,
  dateTime,
  canUpdateRepair,
  canReceiveFromTech,
  Table,
  updateFaultyStatus,
}) {
  const [view, setView] = useTaskView(["list", ...(canCreateRepair ? ["create"] : [])], "list");
  const [faultyView, setFaultyView] = useState("pending");
  const [selectedId, setSelectedId] = useState(null);
  const techCases = faultyProducts.filter((item) => item.afterSalesCaseId);
  const pendingFromTech = techCases.filter((item) => item.status === "PENDING");
  const selectedItem = pendingFromTech.find((item) => item.id === selectedId) || null;
  const faultyStock = Array.from(faultyProducts.filter((item) => item.status !== "PENDING").reduce((groups, item) => {
    const key = `${item.warehouse?.id || "-"}:${item.product?.id || "-"}`;
    const current = groups.get(key) || { id: key, warehouse: item.warehouse, product: item.product, quantity: 0, faults: new Set(), updatedAt: item.createdAt };
    current.quantity += Number(item.quantity || 0);
    (item.afterSalesCase?.selectedFaultCodes || []).forEach((fault) => current.faults.add(fault));
    if (new Date(item.createdAt) > new Date(current.updatedAt)) current.updatedAt = item.createdAt;
    groups.set(key, current);
    return groups;
  }, new Map()).values()).map((item) => ({ ...item, faults: [...item.faults] }));
  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng hàng lỗi"
        items={[
          { id: "list", label: `Danh sách phiếu (${faultyProducts.length})` },
          ...(canCreateRepair ? [{ id: "create", label: "Tạo phiếu lỗi" }] : []),
        ]}
        onSelect={setView}
      />

      {canCreateRepair && view === "create" ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tạo phiếu lỗi</h2>
              <p>Ghi nhận hàng lỗi từ kho, bảo hành hoặc hỗ trợ khách hàng.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Kho
              <select value={faultyForm.warehouseId} onChange={(event) => setFaultyForm((current) => ({ ...current, warehouseId: event.target.value }))}>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>{warehouse.branch.name} / {warehouse.name}</option>
                ))}
              </select>
            </label>
            <label>
              Sản phẩm
              <select value={faultyForm.productId} onChange={(event) => setFaultyForm((current) => ({ ...current, productId: event.target.value }))}>
                {currentInventoryProducts.map((product) => (
                  <option key={product.id} value={product.id}>{product.name} ({product.sku})</option>
                ))}
              </select>
            </label>
            <label>
              Số lượng
              <input type="number" min="1" value={faultyForm.quantity} onChange={(event) => setFaultyForm((current) => ({ ...current, quantity: event.target.value }))} />
            </label>
            <label className={styles.fullSpan}>
              Lý do
              <textarea value={faultyForm.reason} onChange={(event) => setFaultyForm((current) => ({ ...current, reason: event.target.value }))} />
            </label>
            <div className={styles.formActions}>
              <button type="button" onClick={submitFaultyProduct} disabled={loading}>Tạo phiếu lỗi</button>
            </div>
          </div>
        </section>
      ) : null}
      {view === "list" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
              <h2>Kho hàng lỗi</h2>
              <p>Tiếp nhận hàng lỗi từ Technical và theo dõi chi tiết kết quả kiểm tra.</p>
            </div>
          </div>
        <WorkbenchSubnav
          activeId={faultyView}
          ariaLabel="Trạng thái tiếp nhận hàng lỗi"
          items={[
            { id: "pending", label: `Chờ nhận từ TECH (${pendingFromTech.length})` },
            { id: "stock", label: `Tồn kho lỗi (${faultyStock.length} SKU)` },
          ]}
          onSelect={setFaultyView}
        />
        {faultyView === "pending" ? <div className={styles.listCards}>
          {pendingFromTech.map((item) => (
            <article key={item.id} className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>{item.product.name}</strong>
                <span>{item.status}</span>
              </div>
              <p>{item.reason}</p>
              <div className={styles.ticketMeta}>
                {item.afterSalesCase?.code ? <span>Hồ sơ: {item.afterSalesCase.code}</span> : null}
                <span>{item.warehouse.branch.name}</span>
                <span>SL: {item.quantity}</span>
                <span>{dateTime(item.createdAt)}</span>
              </div>
              <div className={styles.ticketActions}>
                {item.afterSalesCase ? <ViewDetailsButton label={`Xem chi tiết kiểm tra ${item.afterSalesCase.code}`} onClick={() => setSelectedId(item.id)} /> : null}
                {canReceiveFromTech && item.afterSalesCaseId && item.status === "PENDING" ? (
                  <button type="button" onClick={() => updateFaultyStatus(item.id, "WARRANTY")} disabled={loading}>Xác nhận đã nhận từ TECH</button>
                ) : canUpdateRepair ? (
                <div className={styles.ticketActions}>
                  {["REPAIRING", "WARRANTY", "RESOLVED"].map((status) => (
                    <button key={status} type="button" onClick={() => updateFaultyStatus(item.id, status)} disabled={loading || item.status === status}>
                      {status}
                    </button>
                  ))}
                </div>
                ) : null}
              </div>
            </article>
          ))}
          {!pendingFromTech.length && <div className={styles.emptyBox}>Không có hàng lỗi mới từ TECH chờ tiếp nhận.</div>}
        </div> : <Table
          rows={faultyStock}
          columns={[
            { key: "product", label: "Sản phẩm", render: (row) => `${row.product?.name || "-"} (${row.product?.sku || "-"})` },
            { key: "warehouse", label: "Kho quản lý", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "quantity", label: "Số lượng lỗi" },
            { key: "faults", label: "Lỗi được đánh dấu", render: (row) => row.faults.join(", ") || "Chưa phân loại" },
            { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt) },
          ]}
          emptyText="Kho chưa có sản phẩm lỗi."
        />}
      </section> : null}
      {selectedItem ? (
        <div className={styles.auditLogModalOverlay} onClick={() => setSelectedId(null)} role="presentation">
          <section className={styles.auditLogModal} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="faulty-receipt-detail-title">
            <div className={styles.panelHeader}>
              <div><h2 id="faulty-receipt-detail-title">Chi tiết kiểm tra</h2><p>{selectedItem.afterSalesCase.code} · {selectedItem.product.name}</p></div>
              <button type="button" className={`${styles.secondaryActionButton} ${styles.modalCloseButton}`} onClick={() => setSelectedId(null)} aria-label="Đóng chi tiết">×</button>
            </div>
            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}><span>Tình trạng lúc nhận</span><strong>{selectedItem.afterSalesCase.receivedCondition || "Chưa ghi nhận"}</strong></div>
              <div className={styles.orderDetailBlock}><span>Kết luận</span><strong>{selectedItem.afterSalesCase.inspectionResult || "Chưa có"}</strong></div>
              <div className={styles.orderDetailBlock}><span>Số lượng</span><strong>{selectedItem.quantity}</strong></div>
            </div>
            <section className={styles.panel}>
              <div className={styles.panelHeader}><div><h2>Nội dung TECH đánh dấu</h2><p>Thông tin được ghi nhận trong bước kiểm tra kỹ thuật.</p></div></div>
              <div className={styles.ticketMeta}>
                <span>Checklist: {(selectedItem.afterSalesCase.inspectionChecklist || []).join(", ") || "Chưa có"}</span>
                <span>Lỗi phát hiện: {(selectedItem.afterSalesCase.selectedFaultCodes || []).join(", ") || "Không có"}</span>
                <span>Ghi chú: {selectedItem.afterSalesCase.inspectionNote || "Không có"}</span>
              </div>
            </section>
          </section>
        </div>
      ) : null}
    </section>
  );
}

