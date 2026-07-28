"use client";

import { useEffect, useMemo, useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import SectionTabs from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";

const EMPTY_FORM = { supplierId: "", reason: "", note: "", quantities: {} };

function getFaultLabel(item) {
  const faultCodes = item.afterSalesCase?.selectedFaultCodes || item.selectedFaultCodes || [];
  return faultCodes.join(", ")
    || item.afterSalesCase?.inspectionResult
    || item.inspectionResult
    || item.reason
    || item.faultReason
    || "Chưa ghi nhận lỗi";
}

export default function SupplierReturnWorkspace({ can, loading, setMessage, setError }) {
  const [view, setView] = useTaskView(["create", "tracking"], "create", "supplier-return");
  const [data, setData] = useState({ warehouse: null, suppliers: [] });
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setError?.("");
    workflowApi.getSupplierReturnCandidates()
      .then((result) => { if (active) setData(result || { warehouse: null, suppliers: [] }); })
      .catch((cause) => { if (active) setError?.(cause.message || "Không tải được hàng lỗi có thể trả nhà cung cấp."); });
    return () => { active = false; };
  }, [setError]);

  const candidates = useMemo(() => data.warehouse?.faultyProducts || [], [data.warehouse?.faultyProducts]);
  const supplierCandidates = useMemo(() => {
    const supplierId = Number(form.supplierId);
    if (!supplierId) return [];
    return candidates.filter((item) => (item.supplierIds || []).some((id) => Number(id) === supplierId));
  }, [candidates, form.supplierId]);
  const filteredCandidates = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return supplierCandidates;
    return supplierCandidates.filter((item) => (
      String(item.product?.name || "").toLowerCase().includes(query)
      || String(item.product?.sku || "").toLowerCase().includes(query)
      || getFaultLabel(item).toLowerCase().includes(query)
    ));
  }, [search, supplierCandidates]);
  const selectedCount = supplierCandidates.filter((item) => Number(form.quantities[item.id] || 0) > 0).length;

  function setQuantity(item, value) {
    setForm((current) => ({ ...current, quantities: { ...current.quantities, [item.id]: value } }));
  }

  function toggleItem(item, checked) {
    setQuantity(item, checked ? Math.min(1, Number(item.quantity || 1)) : "");
  }

  function selectVisible() {
    setForm((current) => ({
      ...current,
      quantities: {
        ...current.quantities,
        ...Object.fromEntries(filteredCandidates.map((item) => [item.id, Math.min(1, Number(item.quantity || 1))])),
      },
    }));
  }

  function selectSupplier(event) {
    setError?.("");
    setMessage?.("");
    setForm((current) => ({ ...current, supplierId: event.target.value, quantities: {} }));
  }

  async function createReturn() {
    if (!form.supplierId) return setError?.("Vui lòng chọn nhà cung cấp.");
    const items = supplierCandidates
      .map((item) => ({ faultyProductId: item.id, quantity: Number(form.quantities[item.id] || 0) }))
      .filter((item) => item.quantity > 0);
    if (!items.length) return setError?.("Vui lòng chọn ít nhất một hàng lỗi thuộc nhà cung cấp đã chọn.");

    setError?.("");
    setMessage?.("");
    setBusy(true);
    try {
      const created = await workflowApi.createSupplierReturn({
        supplierId: Number(form.supplierId),
        warehouseId: data.warehouse.id,
        reason: form.reason || undefined,
        note: form.note || undefined,
        items,
      });
      const createdFaultyProductIds = new Set(items.map((item) => item.faultyProductId));
      setData((current) => ({
        ...current,
        warehouse: current.warehouse ? {
          ...current.warehouse,
          faultyProducts: (current.warehouse.faultyProducts || []).filter((item) => !createdFaultyProductIds.has(item.id)),
        } : null,
      }));
      setMessage?.(`Đã tạo ${created.code}. Hãy gửi Supervisor từ danh sách nghiệp vụ.`);
      setForm(EMPTY_FORM);
      setSearch("");
      setView("tracking");
    } catch (cause) {
      setError?.(cause.message || "Không thể tạo yêu cầu trả nhà cung cấp.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.stack}>
      <SectionTabs
        activeId={view}
        ariaLabel="Chức năng trả hàng nhà cung cấp"
        items={[{ id: "create", label: "Tạo yêu cầu" }, { id: "tracking", label: "Theo dõi trả NCC" }]}
        onSelect={setView}
      />
      {view === "create" ? (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Tạo yêu cầu trả hàng lỗi cho nhà cung cấp</h2>
              <p>Kho được xác định theo chi nhánh của nhân viên. Hồ sơ sẽ gửi Supervisor chi nhánh duyệt.</p>
            </div>
          </div>
          <div className={styles.formGrid}>
            <label>
              Kho chi nhánh
              <input value={data.warehouse ? `${data.warehouse.branch?.name} / ${data.warehouse.name}` : "Chưa có kho chi nhánh mặc định"} disabled />
            </label>
            <label>
              Nhà cung cấp
              <select value={form.supplierId} onChange={selectSupplier}>
                <option value="">Chọn nhà cung cấp</option>
                {data.suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
              </select>
            </label>
            <div className={`${styles.fullSpan} ${styles.supplierReturnPicker}`}>
              <div className={styles.supplierReturnToolbar}>
                <label>Tìm hàng lỗi<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tên hoặc SKU" disabled={!form.supplierId} /></label>
                <div>
                  <span>Đã chọn: <strong>{selectedCount}</strong></span>
                  <button type="button" className={styles.secondaryActionButton} onClick={selectVisible} disabled={!filteredCandidates.length}>Chọn tất cả đang hiển thị</button>
                  <button type="button" className={styles.secondaryActionButton} onClick={() => setForm((current) => ({ ...current, quantities: {} }))} disabled={!selectedCount}>Bỏ chọn</button>
                </div>
              </div>
              <div className={styles.supplierReturnList}>
                {filteredCandidates.length ? <div className={styles.supplierReturnListHeader} aria-hidden="true"><span>Sản phẩm lỗi</span><span>Số lượng trả</span></div> : null}
                {filteredCandidates.map((item) => {
                  const selected = Number(form.quantities[item.id] || 0) > 0;
                  return (
                    <div key={item.id} className={`${styles.supplierReturnItem} ${selected ? styles.supplierReturnItemSelected : ""}`}>
                      <label className={styles.supplierReturnCheck}>
                        <input type="checkbox" checked={selected} onChange={(event) => toggleItem(item, event.target.checked)} />
                        <span><strong>{item.product?.name}</strong><small>{item.product?.sku || "-"} · Tồn lỗi: {item.quantity}</small><small className={styles.supplierReturnFault}>Lỗi: {getFaultLabel(item)}</small></span>
                      </label>
                      {selected ? <label className={styles.supplierReturnQuantity}><span className={styles.srOnly}>Số lượng trả</span><input aria-label={`Số lượng trả ${item.product?.name || item.product?.sku || ""}`} type="number" min="1" max={item.quantity} value={form.quantities[item.id]} onChange={(event) => setQuantity(item, event.target.value)} /></label> : <span className={styles.supplierReturnNotSelected}>—</span>}
                    </div>
                  );
                })}
              </div>
              {!form.supplierId ? <div className={styles.emptyBox}>Chọn nhà cung cấp để xem sản phẩm lỗi phù hợp.</div> : null}
              {form.supplierId && !supplierCandidates.length && candidates.length ? <div className={styles.emptyBox}>Không có sản phẩm lỗi thuộc nhà cung cấp đã chọn.</div> : null}
              {form.supplierId && supplierCandidates.length > 0 && !filteredCandidates.length ? <div className={styles.emptyBox}>Không tìm thấy sản phẩm lỗi theo từ khóa.</div> : null}
              {data.warehouse && !candidates.length ? <div className={styles.emptyBox}>Kho chi nhánh chưa có hàng lỗi đủ điều kiện trả nhà cung cấp.</div> : null}
            </div>
            <label className={styles.fullSpan}>Lý do<textarea value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} /></label>
            <label className={styles.fullSpan}>Ghi chú bàn giao<textarea value={form.note} onChange={(event) => setForm((current) => ({ ...current, note: event.target.value }))} /></label>
            <div className={styles.formActions}><button type="button" disabled={loading || busy || !data.warehouse || !form.supplierId || !selectedCount} onClick={createReturn}>{busy ? "Đang tạo..." : "Tạo bản nháp trả NCC"}</button></div>
          </div>
        </section>
      ) : (
        <WorkflowDomainSection domain="supplierReturns" title="Theo dõi yêu cầu trả nhà cung cấp" description="Theo dõi hồ sơ từ lúc gửi Supervisor đến khi đóng gói, xuất trả và nhận hàng đổi." can={can} roleName="WAREHOUSE_STAFF" setMessage={setMessage} setError={setError} />
      )}
    </section>
  );
}
