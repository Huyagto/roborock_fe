import { useEffect, useMemo, useState } from "react";
import workbenchApi from "@/features/workbench/api/workbenchApi";
import WorkflowDomainSection from "@/features/workbench/sections/workflows/WorkflowDomainSection";
import WorkbenchSubnav from "@/features/workbench/components/WorkbenchSubnav";
import ViewDetailsButton from "@/features/workbench/components/ViewDetailsButton";
import useTaskView from "@/features/workbench/hooks/useTaskView";
import styles from "@/shared/ui/admin/AdminSurface.module.css";

function getSupplierReturnFaultLabel(item) {
  const faultCodes = item.afterSalesCase?.selectedFaultCodes || item.selectedFaultCodes || [];
  if (faultCodes.length) return faultCodes.join(", ");
  return item.afterSalesCase?.inspectionResult
    || item.inspectionResult
    || item.reason
    || item.faultReason
    || "Chưa ghi nhận lỗi";
}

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
  const [view, setView] = useTaskView(["list", "stock", "externalRepairs", ...(canCreateRepair ? ["create"] : []), ...(canCreateSupplierReturn ? ["supplierReturn"] : [])], "list");
  const [supplierReturnView, setSupplierReturnView] = useTaskView(["create", "tracking"], "create", "supplier-return");
  const [selectedId, setSelectedId] = useState(null);
  const [returnData, setReturnData] = useState({ warehouse: null, suppliers: [] });
  const [returnForm, setReturnForm] = useState({ supplierId: "", reason: "", note: "", quantities: {} });
  const [returnSearch, setReturnSearch] = useState("");
  const [returnError, setReturnError] = useState("");
  const [returnSuccess, setReturnSuccess] = useState("");
  const [replacementBusy, setReplacementBusy] = useState(false);
  useEffect(() => {
    if (!canCreateSupplierReturn) return;
    workbenchApi.getSupplierReturnCandidates()
      .then((data) => setReturnData(data || { warehouse: null, suppliers: [] }))
      .catch((error) => setReturnError(error.message || "Không tải được hàng lỗi có thể trả NCC."));
  }, [canCreateSupplierReturn]);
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
  const supplierReturnCandidates = returnData.warehouse?.faultyProducts || [];
  const filteredReturnCandidates = useMemo(() => {
    const candidates = returnData.warehouse?.faultyProducts || [];
    const query = returnSearch.trim().toLowerCase();
    if (!query) return candidates;
    return candidates.filter((item) => (
      String(item.product?.name || "").toLowerCase().includes(query)
      || String(item.product?.sku || "").toLowerCase().includes(query)
      || String(getSupplierReturnFaultLabel(item)).toLowerCase().includes(query)
    ));
  }, [returnData.warehouse?.faultyProducts, returnSearch]);
  const selectedReturnCount = supplierReturnCandidates.filter((item) => Number(returnForm.quantities[item.id] || 0) > 0).length;

  async function completeWarrantyReplacement() {
    if (!selectedItem?.afterSalesCaseId || !selectedItem?.warehouse?.id) return;
    setReplacementBusy(true);
    setError?.("");
    try {
      await workbenchApi.issueWarrantyReplacement(selectedItem.afterSalesCaseId, {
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

  function toggleSupplierReturnItem(item, checked) {
    setReturnForm((current) => ({
      ...current,
      quantities: {
        ...current.quantities,
        [item.id]: checked ? Math.min(1, Number(item.quantity || 1)) : "",
      },
    }));
  }

  function selectVisibleSupplierReturns() {
    setReturnForm((current) => ({
      ...current,
      quantities: {
        ...current.quantities,
        ...Object.fromEntries(filteredReturnCandidates.map((item) => [item.id, Math.min(1, Number(item.quantity || 1))])),
      },
    }));
  }
  return (
    <section className={styles.stack}>
      <WorkbenchSubnav
        activeId={view}
        ariaLabel="Chức năng hàng lỗi"
        items={[
          { id: "list", label: `Danh sách phiếu (${faultyProducts.length})` },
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
                  <button type="button" onClick={() => setSelectedId(item.id)} disabled={loading}>Xử lý đổi máy đã duyệt</button>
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
          {!pendingFromTech.length && <div className={styles.emptyBox}>Không có yêu cầu đổi sản phẩm đã duyệt đang chờ kho xử lý.</div>}
        </div>
      </section> : null}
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
      {view === "externalRepairs" ? <WorkflowDomainSection domain="externalRepairs" title="Robot khách sửa ngoài" description="Gửi robot ra đơn vị sửa ngoài, xác nhận nhận lại và bàn giao cho khách. Luồng này không thay đổi tồn kho bán được." can={can} roleName="WAREHOUSE_STAFF" setMessage={setMessage} /> : null}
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
          </section>
        </div>
      ) : null}
      {canCreateSupplierReturn && view === "supplierReturn" ? (
        <section className={styles.stack}>
          <WorkbenchSubnav
            activeId={supplierReturnView}
            ariaLabel="Chức năng trả hàng nhà cung cấp"
            items={[
              { id: "create", label: "Tạo yêu cầu" },
              { id: "tracking", label: "Theo dõi trả NCC" },
            ]}
            onSelect={setSupplierReturnView}
          />

          {supplierReturnView === "create" ? <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tạo yêu cầu trả hàng lỗi cho nhà cung cấp</h2>
              <p>Kho được xác định tự động theo chi nhánh của nhân viên. Hồ sơ sẽ gửi Supervisor chi nhánh duyệt.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Kho chi nhánh
              <input value={returnData.warehouse ? `${returnData.warehouse.branch?.name} / ${returnData.warehouse.name}` : "Chưa có kho chi nhánh mặc định"} disabled />
            </label>
            <label>
              Nhà cung cấp
              <select value={returnForm.supplierId} onChange={(event) => setReturnForm((current) => ({ ...current, supplierId: event.target.value }))}>
                <option value="">Chọn nhà cung cấp</option>
                {returnData.suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
              </select>
            </label>
            <div className={`${styles.fullSpan} ${styles.supplierReturnPicker}`}>
              <div className={styles.supplierReturnToolbar}>
                <label>
                  Tìm hàng lỗi
                  <input value={returnSearch} onChange={(event) => setReturnSearch(event.target.value)} placeholder="Tìm theo tên hoặc SKU" />
                </label>
                <div>
                  <span>Đã chọn: <strong>{selectedReturnCount}</strong></span>
                  <button type="button" className={styles.secondaryActionButton} onClick={selectVisibleSupplierReturns} disabled={!filteredReturnCandidates.length}>Chọn tất cả đang hiển thị</button>
                  <button type="button" className={styles.secondaryActionButton} onClick={() => setReturnForm((current) => ({ ...current, quantities: {} }))} disabled={!selectedReturnCount}>Bỏ chọn</button>
                </div>
              </div>
              <div className={styles.supplierReturnList}>
              {filteredReturnCandidates.length ? (
                <div className={styles.supplierReturnListHeader} aria-hidden="true">
                  <span>Sản phẩm lỗi</span>
                  <span>Số lượng trả</span>
                </div>
              ) : null}
              {filteredReturnCandidates.map((item) => {
                const selected = Number(returnForm.quantities[item.id] || 0) > 0;
                return (
                  <div key={item.id} className={`${styles.supplierReturnItem} ${selected ? styles.supplierReturnItemSelected : ""}`}>
                    <label className={styles.supplierReturnCheck}>
                      <input type="checkbox" checked={selected} onChange={(event) => toggleSupplierReturnItem(item, event.target.checked)} />
                      <span>
                        <strong>{item.product?.name}</strong>
                        <small>{item.product?.sku || "-"} · Tồn lỗi: {item.quantity}</small>
                        <small className={styles.supplierReturnFault}>Lỗi: {getSupplierReturnFaultLabel(item)}</small>
                      </span>
                    </label>
                    {selected ? <label className={styles.supplierReturnQuantity}><span className={styles.srOnly}>Số lượng trả</span><input aria-label={`Số lượng trả ${item.product?.name || item.product?.sku || ""}`} type="number" min="1" max={item.quantity} value={returnForm.quantities[item.id]} onChange={(event) => setReturnForm((current) => ({ ...current, quantities: { ...current.quantities, [item.id]: event.target.value } }))} /></label> : <span className={styles.supplierReturnNotSelected}>—</span>}
                  </div>
                );
              })}
              </div>
              {!filteredReturnCandidates.length && supplierReturnCandidates.length ? <div className={styles.emptyBox}>Không tìm thấy hàng lỗi phù hợp.</div> : null}
              {returnData.warehouse && !returnData.warehouse.faultyProducts?.length ? <div className={styles.emptyBox}>Kho chi nhánh chưa có hàng lỗi đủ điều kiện trả NCC.</div> : null}
            </div>
            <label className={styles.fullSpan}>Lý do<textarea value={returnForm.reason} onChange={(event) => setReturnForm((current) => ({ ...current, reason: event.target.value }))} /></label>
            <label className={styles.fullSpan}>Ghi chú bàn giao<textarea value={returnForm.note} onChange={(event) => setReturnForm((current) => ({ ...current, note: event.target.value }))} /></label>
            <div className={styles.formActions}>
              <button type="button" disabled={loading || !returnData.warehouse || !returnForm.supplierId} onClick={async () => {
                const items = (returnData.warehouse?.faultyProducts || []).map((item) => ({ faultyProductId: item.id, quantity: Number(returnForm.quantities[item.id] || 0) })).filter((item) => item.quantity > 0);
                if (!items.length) { setReturnError("Vui lòng chọn ít nhất một hàng lỗi và số lượng cần trả."); return; }
                setReturnError(""); setReturnSuccess("");
                try {
                  const created = await workbenchApi.createSupplierReturn({ supplierId: Number(returnForm.supplierId), warehouseId: returnData.warehouse.id, reason: returnForm.reason || undefined, note: returnForm.note || undefined, items });
                  setReturnSuccess(`Đã tạo ${created.code}. Hãy gửi Supervisor từ danh sách nghiệp vụ.`);
                  setReturnForm({ supplierId: "", reason: "", note: "", quantities: {} });
                } catch (error) { setReturnError(error.message || "Không thể tạo yêu cầu trả NCC."); }
              }}>Tạo bản nháp trả NCC</button>
            </div>
          </div>
          {returnError ? <p className={styles.errorBox}>{returnError}</p> : null}
          {returnSuccess ? <p className={styles.successBox}>{returnSuccess}</p> : null}
          </section> : null}

          {supplierReturnView === "tracking" ? <WorkflowDomainSection
            domain="supplierReturns"
            title="Theo dõi yêu cầu trả nhà cung cấp"
            description="Theo dõi hồ sơ từ lúc gửi Supervisor đến khi đóng gói, xuất trả và nhận hàng đổi."
            can={can}
            roleName="WAREHOUSE_STAFF"
          /> : null}
        </section>
      ) : null}
    </section>
  );
}

