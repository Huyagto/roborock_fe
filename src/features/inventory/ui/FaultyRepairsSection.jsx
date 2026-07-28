import { useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import { getFaultyStatusLabel } from "@/shared/lib/operationalStatusLabels";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import WarrantyReplacementHistorySection from "@/features/operational-workflows/components/WarrantyReplacementHistorySection";
import SupplierReturnWorkspace from "./SupplierReturnWorkspace";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import ViewDetailsButton from "@/shared/ui/actions/ViewDetailsButton";
import useTaskView from "@/shared/hooks/useTaskView";
import Modal from "@/shared/ui/overlay/Modal";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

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
  setFaultyProducts,
  setMessage,
  setError,
  canCreateSupplierReturn,
  can,
}) {
  const [view, setView] = useTaskView(["list", "warrantyHistory", "stock", "externalRepairs", ...(canCreateRepair ? ["create"] : []), ...(canCreateSupplierReturn ? ["supplierReturn"] : [])], "list");
  const [selectedId, setSelectedId] = useState(null);
  const [replacementBusy, setReplacementBusy] = useState(false);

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
  async function completeWarrantyReplacement() {
    if (!selectedItem?.afterSalesCaseId || !selectedItem?.warehouse?.id) return;
    setReplacementBusy(true);
    setError?.("");
    try {
      await workflowApi.issueWarrantyReplacement(selectedItem.afterSalesCaseId, {
        warehouseId: Number(selectedItem.warehouse.id),
      });
      setFaultyProducts?.((items) => items.filter((item) => item.id !== selectedItem.id));
      setMessage?.(`Đã hoàn tất đổi máy bảo hành cho ${selectedItem.afterSalesCase.code}.`);
      setSelectedId(null);
    } catch (error) {
      setError?.(error.message || "Không thể hoàn tất đổi máy bảo hành.");
    } finally {
      setReplacementBusy(false);
    }
  }

  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng hàng lỗi"
        items={[
          { id: "list", label: `Danh sách phiếu ` },
          { id: "warrantyHistory", label: "Lịch sử bảo hành" },
          { id: "stock", label: `Tồn kho lỗi (${faultyStock.length} SKU)` },
          { id: "externalRepairs", label: "Sửa ngoài bảo hành" },
          ...(canCreateRepair ? [{ id: "create", label: "Tạo phiếu lỗi" }] : []),
          ...(canCreateSupplierReturn ? [{ id: "supplierReturn", label: "Tạo yêu cầu trả NCC" }] : []),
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
              <p>Xử lý các yêu cầu đổi sản phẩm đã được Supervisor chi nhánh phê duyệt.</p>
            </div>
          </div>
        <div className={styles.listCards}>
          {pendingFromTech.map((item) => (
            <article key={item.id} className={styles.ticketCard}>
              <div className={styles.ticketTop}>
                <strong>{item.product.name}</strong>
                <span>{getFaultyStatusLabel(item.status)}</span>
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
                  <button type="button" onClick={() => setSelectedId(item.id)} disabled={loading}>Xử lý đổi máy đã duyệt</button>
                ) : canUpdateRepair ? (
                <div className={styles.ticketActions}>
                  {["REPAIRING", "WARRANTY", "RESOLVED"].map((status) => (
                    <button key={status} type="button" onClick={() => updateFaultyStatus(item.id, status)} disabled={loading || item.status === status}>
                      {getFaultyStatusLabel(status)}
                    </button>
                  ))}
                </div>
                ) : null}
              </div>
            </article>
          ))}
          {!pendingFromTech.length && <div className={styles.emptyBox}>Không có yêu cầu đổi sản phẩm đã duyệt đang chờ kho xử lý.</div>}
        </div>
      </section> : null}
      {view === "warrantyHistory" ? <WarrantyReplacementHistorySection can={can} roleName="WAREHOUSE_STAFF" /> : null}
      {view === "stock" ? <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Tồn kho lỗi</h2>
            <p>Theo dõi số lượng hàng lỗi đang được quản lý tại kho theo từng sản phẩm.</p>
          </div>
        </div>
        <Table
          rows={faultyStock}
          columns={[
            { key: "product", label: "Sản phẩm", render: (row) => `${row.product?.name || "-"} (${row.product?.sku || "-"})` },
            { key: "warehouse", label: "Kho quản lý", render: (row) => `${row.warehouse?.branch?.name || "-"} / ${row.warehouse?.name || "-"}` },
            { key: "quantity", label: "Số lượng lỗi" },
            { key: "faults", label: "Lỗi được đánh dấu", render: (row) => row.faults.join(", ") || "Chưa phân loại" },
            { key: "updatedAt", label: "Cập nhật", render: (row) => dateTime(row.updatedAt) },
          ]}
          emptyText="Kho chưa có sản phẩm lỗi."
        />
      </section> : null}
      {view === "externalRepairs" ? <WorkflowDomainSection domain="externalRepairs" title="Robot khách sửa ngoài" description="Gửi robot đến nhà cung cấp sửa chữa và theo dõi các hồ sơ Warehouse đã xử lý." can={can} roleName="WAREHOUSE_STAFF" setMessage={setMessage} enableHistory /> : null}
      {selectedItem ? (
        <Modal open onClose={() => setSelectedId(null)} title="Chi tiết kiểm tra" description={`${selectedItem.afterSalesCase.code} · ${selectedItem.product.name}`} className={styles.auditLogModal}>
            <div className={styles.orderDetailGrid}>
              <div className={styles.orderDetailBlock}><span>Tình trạng lúc nhận</span><strong>{selectedItem.afterSalesCase.receivedCondition || "Chưa ghi nhận"}</strong></div>
              <div className={styles.orderDetailBlock}><span>Kết luận</span><strong>{selectedItem.afterSalesCase.inspectionResult || "Chưa có"}</strong></div>
              <div className={styles.orderDetailBlock}><span>Số lượng</span><strong>{selectedItem.quantity}</strong></div>
              <div className={styles.orderDetailBlock}><span>Supervisor duyệt lúc</span><strong>{dateTime(selectedItem.afterSalesCase.approvedAt)}</strong></div>
            </div>
            <section className={styles.panel}>
              <div className={styles.panelHeader}><div><h2>Nội dung TECH đánh dấu</h2><p>Thông tin được ghi nhận trong bước kiểm tra kỹ thuật.</p></div></div>
              <div className={styles.ticketMeta}>
                <span>Checklist: {(selectedItem.afterSalesCase.inspectionChecklist || []).join(", ") || "Chưa có"}</span>
                <span>Lỗi phát hiện: {(selectedItem.afterSalesCase.selectedFaultCodes || []).join(", ") || "Không có"}</span>
                <span>Ghi chú: {selectedItem.afterSalesCase.inspectionNote || "Không có"}</span>
              </div>
            </section>
            {canReceiveFromTech ? <div className={styles.formGrid}>
              <div className={styles.formActions}><button type="button" disabled={replacementBusy} onClick={completeWarrantyReplacement}>{replacementBusy ? "Đang hoàn tất..." : "Xác nhận xuất sản phẩm đổi và hoàn tất"}</button></div>
            </div> : null}
        </Modal>
      ) : null}
      {canCreateSupplierReturn && view === "supplierReturn" ? <SupplierReturnWorkspace can={can} loading={loading} setMessage={setMessage} setError={setError} /> : null}
    </section>
  );
}

