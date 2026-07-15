import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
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
  updateFaultyStatus,
}) {
  const [view, setView] = useTaskView(["list", ...(canCreateRepair ? ["create"] : [])], "list");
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
            <h2>Phiếu lỗi / sửa chữa</h2>
            <p>Service staff có thể theo dõi, tech staff có thể đổi trạng thái.</p>
          </div>
        </div>
        <div className={styles.listCards}>
          {faultyProducts.map((item) => (
            <article key={item.id} className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>{item.product.name}</strong>
                <span>{item.status}</span>
              </div>
              <p>{item.reason}</p>
              <div className={styles.ticketMeta}>
                <span>{item.warehouse.branch.name}</span>
                <span>SL: {item.quantity}</span>
                <span>{dateTime(item.createdAt)}</span>
              </div>
              {canReceiveFromTech && item.status === "PENDING" ? (
                <div className={styles.ticketActions}>
                  <button type="button" onClick={() => updateFaultyStatus(item.id, "WARRANTY")} disabled={loading}>Xác nhận đã nhận từ TECH</button>
                </div>
              ) : canUpdateRepair ? (
                <div className={styles.ticketActions}>
                  {["REPAIRING", "WARRANTY", "RESOLVED"].map((status) => (
                    <button key={status} type="button" onClick={() => updateFaultyStatus(item.id, status)} disabled={loading || item.status === status}>
                      {status}
                    </button>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
          {!faultyProducts.length && <div className={styles.emptyBox}>Chưa có phiếu lỗi.</div>}
        </div>
      </section> : null}
    </section>
  );
}

