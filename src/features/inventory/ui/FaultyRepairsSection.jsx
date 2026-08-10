import { useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import { getFaultyStatusLabel, getWorkflowStatusLabel } from "@/shared/lib/operationalStatusLabels";
import WorkflowDomainSection from "@/features/operational-workflows/components/WorkflowDomainSection";
import WarrantyReplacementHistorySection from "@/features/operational-workflows/components/WarrantyReplacementHistorySection";
import SupplierReturnWorkspace from "./SupplierReturnWorkspace";
import WorkbenchSubnav from "@/shared/ui/navigation/SectionTabs";
import useTaskView from "@/shared/hooks/useTaskView";
import Modal from "@/shared/ui/overlay/Modal";
import styles from "@/shared/ui/operations/OperationalSurface.module.css";
import detailStyles from "./FaultyRepairDetail.module.css";

const warrantyCauseLabels = {
  MANUFACTURER_DEFECT: "Lỗi kỹ thuật từ nhà sản xuất",
  SHIPPING_DAMAGE: "Hư hỏng trong quá trình vận chuyển",
  OUT_OF_WARRANTY: "Hết thời hạn bảo hành",
  INVALID_PURCHASE_PROOF: "Chứng từ mua hàng không hợp lệ",
  SEAL_DAMAGED: "Tem hỏng hoặc có dấu hiệu tháo máy",
  UNAUTHORIZED_REPAIR: "Đã sửa ngoài hệ thống ủy quyền",
  NORMAL_WEAR: "Hao mòn tự nhiên",
  CUSTOMER_DAMAGE: "Hư hỏng do khách hàng",
  SERIAL_INVALID: "Mã thiết bị không hợp lệ",
  ANIMAL_OR_INSECT: "Động vật hoặc côn trùng xâm nhập",
  FORCE_MAJEURE: "Sự cố bất khả kháng",
  MISUSE_OR_ENVIRONMENT: "Sử dụng sai hướng dẫn hoặc môi trường",
  NON_VN_MARKET: "Không dành cho thị trường Việt Nam",
  UNAUTHORIZED_ACCESSORY: "Phụ kiện hoặc phần mềm không chính hãng",
  NO_FAULT_FOUND: "Không phát hiện lỗi",
};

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
  Table,
  setFaultyProducts,
  setMessage,
  setError,
  canCreateSupplierReturn,
  can,
}) {
  const [view, setView] = useTaskView(["list", "warrantyHistory", "stock", "externalRepairs", ...(canCreateRepair ? ["create"] : []), ...(canCreateSupplierReturn ? ["supplierReturn"] : [])], "list");
  const [selectedId, setSelectedId] = useState(null);
  const [replacementBusy, setReplacementBusy] = useState(false);
  const [replacementSerials, setReplacementSerials] = useState([]);
  const [replacementSerialNumber, setReplacementSerialNumber] = useState("");
  const [replacementSerialsLoading, setReplacementSerialsLoading] = useState(false);

  const techCases = faultyProducts.filter((item) => item.afterSalesCaseId);
  const approvedReplacementTasks = techCases.filter((item) => item.status === "PENDING" && item.afterSalesCase?.status === "REPLACEMENT_APPROVED");
  const selectedItem = approvedReplacementTasks.find((item) => item.id === selectedId) || null;
  const selectedCase = selectedItem?.afterSalesCase || null;
  const faultyStock = Array.from(faultyProducts.filter((item) => item.status !== "PENDING").reduce((groups, item) => {
    const key = `${item.warehouse?.id || "-"}:${item.product?.id || "-"}`;
    const current = groups.get(key) || { id: key, warehouse: item.warehouse, product: item.product, quantity: 0, faults: new Set(), updatedAt: item.createdAt };
    current.quantity += Number(item.quantity || 0);
    (item.afterSalesCase?.selectedFaultCodes || []).forEach((fault) => current.faults.add(fault));
    if (new Date(item.createdAt) > new Date(current.updatedAt)) current.updatedAt = item.createdAt;
    groups.set(key, current);
    return groups;
  }, new Map()).values()).map((item) => ({ ...item, faults: [...item.faults] }));
  function closeReplacement() {
    setSelectedId(null);
    setReplacementSerials([]);
    setReplacementSerialNumber("");
  }

  async function openReplacement(item) {
    setSelectedId(item.id);
    setReplacementSerials([]);
    setReplacementSerialNumber("");
    setReplacementSerialsLoading(true);
    setError?.("");
    try {
      const result = await workflowApi.listWarrantyReplacementSerials(item.afterSalesCaseId, Number(item.warehouse.id));
      const serials = Array.isArray(result?.serials) ? result.serials : [];
      setReplacementSerials(serials);
      setReplacementSerialNumber(result?.suggestedSerialNumber || serials[0]?.serialNumber || "");
    } catch (cause) {
      setError?.(cause.message || "Không thể tải mã thiết bị đang có trong kho.");
    } finally {
      setReplacementSerialsLoading(false);
    }
  }
  async function completeWarrantyReplacement() {
    if (!selectedItem?.afterSalesCaseId || !selectedItem?.warehouse?.id || !replacementSerialNumber.trim()) return;
    setReplacementBusy(true);
    setError?.("");
    try {
      await workflowApi.issueWarrantyReplacement(selectedItem.afterSalesCaseId, {
        warehouseId: Number(selectedItem.warehouse.id),
        replacementSerialNumber: replacementSerialNumber.trim(),
      });
      setFaultyProducts?.((items) => items.filter((item) => item.id !== selectedItem.id));
      setMessage?.(`Đã hoàn tất đổi máy bảo hành cho ${selectedItem.afterSalesCase.code}.`);
      closeReplacement();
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
          {approvedReplacementTasks.map((item) => (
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
                <button type="button" onClick={() => void openReplacement(item)} disabled={loading}>Xử lý đổi máy đã duyệt</button>
              </div>
            </article>
          ))}
          {!approvedReplacementTasks.length && <div className={styles.emptyBox}>Không có yêu cầu đổi sản phẩm đã duyệt đang chờ kho xử lý.</div>}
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
      {selectedItem && selectedCase ? (
        <Modal
          open
          onClose={closeReplacement}
          title={`Xử lý đổi máy · ${selectedCase.code}`}
          description={`${selectedItem.product.name} · ${getWorkflowStatusLabel(selectedCase.status)}`}
          className={`${styles.auditLogModal} ${detailStyles.modal}`}
          bodyClassName={detailStyles.body}
          footer={<div className={detailStyles.actions}>
            <button type="button" className={detailStyles.closeButton} disabled={replacementBusy} onClick={closeReplacement}>Đóng</button>
            <button type="button" disabled={replacementBusy || replacementSerialsLoading || !replacementSerialNumber.trim()} onClick={completeWarrantyReplacement}>{replacementBusy ? "Đang hoàn tất..." : "Xác nhận xuất sản phẩm đổi và hoàn tất"}</button>
          </div>}
        >
          <div className={detailStyles.detail}>
            <section className={detailStyles.identity}>
              <div><span>Sản phẩm đổi bảo hành</span><h3>{selectedItem.product.name}</h3><p>SKU: {selectedItem.product.sku || "-"} · Số lượng: {selectedItem.quantity}</p></div>
              <strong>{getWorkflowStatusLabel(selectedCase.status)}</strong>
            </section>

            <section className={detailStyles.factGrid} aria-label="Thông tin hồ sơ">
              <div><span>Mã hồ sơ</span><strong>{selectedCase.code}</strong></div>
              <div><span>Mã máy cũ</span><strong>{selectedCase.actualSerialNumber || selectedCase.serialNumber || "Chưa ghi nhận"}</strong></div>
              <div><span>Chi nhánh</span><strong>{selectedItem.warehouse?.branch?.name || "-"}</strong></div>
              <div><span>Kho xử lý</span><strong>{selectedItem.warehouse?.name || "-"}</strong></div>
              <div><span>Người duyệt</span><strong>{selectedCase.approver?.fullName || `Người dùng #${selectedCase.approvedBy || "-"}`}</strong></div>
              <div><span>Duyệt lúc</span><strong>{dateTime(selectedCase.approvedAt)}</strong></div>
            </section>

            <section className={detailStyles.replacementSelector}>
              <label>
                <span>Mã máy thay thế</span>
                <input
                  type="text"
                  value={replacementSerialNumber}
                  disabled={replacementBusy || replacementSerialsLoading}
                  maxLength={160}
                  list={replacementSerials.length ? "replacement-serials-" + selectedCase.id : undefined}
                  placeholder={replacementSerialsLoading ? "Đang tạo mã gợi ý..." : "Nhập mã thiết bị mới"}
                  onChange={(event) => setReplacementSerialNumber(event.target.value)}
                />
                {replacementSerials.length ? (
                  <datalist id={"replacement-serials-" + selectedCase.id}>
                    {replacementSerials.map((serial) => <option key={serial.id} value={serial.serialNumber} />)}
                  </datalist>
                ) : null}
              </label>
            </section>
            <div className={detailStyles.columns}>
              <section className={detailStyles.infoSection}>
                <header><h3>Khách hàng và đơn mua</h3></header>
                <dl>
                  <div><dt>Khách hàng</dt><dd>{selectedCase.customer?.fullName || "-"}</dd></div>
                  <div><dt>Liên hệ</dt><dd>{[selectedCase.customer?.phone, selectedCase.customer?.email].filter(Boolean).join(" · ") || "-"}</dd></div>
                  <div><dt>Địa chỉ</dt><dd>{selectedCase.customer?.address || "-"}</dd></div>
                  <div><dt>Đơn nguồn</dt><dd>{selectedCase.sourceOrder?.code || (selectedCase.orderId ? `Đơn #${selectedCase.orderId}` : `POS #${selectedCase.posOrderId || "-"}`)}</dd></div>
                  <div><dt>Ngày mua</dt><dd>{dateTime(selectedCase.sourceOrder?.createdAt)}</dd></div>
                  <div><dt>Bảo hành</dt><dd>{selectedCase.warrantyStatus === "ACTIVE" ? "Còn bảo hành" : selectedCase.warrantyStatus === "EXPIRED" ? "Đã hết bảo hành" : "Chưa xác định"}</dd></div>
                  <div><dt>Thời hạn</dt><dd>{dateTime(selectedCase.warrantyStartDate)} đến {dateTime(selectedCase.warrantyEndDate)}</dd></div>
                </dl>
              </section>

              <section className={detailStyles.infoSection}>
                <header><h3>Tiếp nhận và kiểm tra</h3></header>
                <dl>
                  <div><dt>Lỗi khách báo</dt><dd>{selectedCase.issueCategory || selectedCase.reason || "-"}</dd></div>
                  <div><dt>Tình trạng lúc nhận</dt><dd>{selectedCase.receivedCondition || "Chưa ghi nhận"}</dd></div>
                  <div><dt>Phụ kiện bàn giao</dt><dd>{Array.isArray(selectedCase.receivedAccessories) && selectedCase.receivedAccessories.length ? selectedCase.receivedAccessories.join(", ") : "Không ghi nhận"}</dd></div>
                  <div><dt>Technical</dt><dd>{selectedCase.assignedTech?.fullName || "Chưa xác định"}</dd></div>
                  <div><dt>Kiểm tra lúc</dt><dd>{dateTime(selectedCase.inspectedAt)}</dd></div>
                  <div><dt>Kết luận</dt><dd>{selectedCase.inspectionResult === "WARRANTY_ELIGIBLE" ? "Đủ điều kiện đổi máy bảo hành" : selectedCase.inspectionResult || "Chưa có"}</dd></div>
                  <div><dt>Nguyên nhân</dt><dd>{warrantyCauseLabels[selectedCase.warrantyCauseCode] || selectedCase.warrantyCauseCode || "Chưa ghi nhận"}</dd></div>
                </dl>
              </section>
            </div>

            <section className={detailStyles.inspectionSection}>
              <header><h3>Kết quả kiểm tra Technical</h3><span>{selectedCase.assignedTech?.fullName || "Technical"}</span></header>
              <div><span>Hạng mục đã kiểm tra</span><div className={detailStyles.tags}>{(selectedCase.inspectionChecklist || []).map((item) => <span key={item}>{item}</span>)}{!selectedCase.inspectionChecklist?.length ? <em>Chưa có</em> : null}</div></div>
              <div><span>Lỗi phát hiện</span><div className={detailStyles.tags}>{(selectedCase.selectedFaultCodes || []).map((item) => <span key={item} className={detailStyles.faultTag}>{item}</span>)}{!selectedCase.selectedFaultCodes?.length ? <em>Không có</em> : null}</div></div>
              <div><span>Ghi chú kiểm tra</span><p>{selectedCase.inspectionNote || "Không có ghi chú"}</p></div>
            </section>

            {selectedCase.evidence?.length ? <section className={detailStyles.evidenceSection}><header><h3>Ảnh chứng từ</h3><span>{selectedCase.evidence.length} ảnh</span></header><div>{selectedCase.evidence.map((item, index) => <a key={item.id} href={item.url} target="_blank" rel="noreferrer">Ảnh tiếp nhận {index + 1}<small>{dateTime(item.createdAt)}</small></a>)}</div></section> : null}

            {selectedCase.history?.length ? <section className={detailStyles.historySection}><header><h3>Lịch sử xử lý</h3></header><ol>{selectedCase.history.map((entry) => <li key={entry.id}><div><strong>{getWorkflowStatusLabel(entry.toStatus)}</strong><span>{entry.actor?.fullName || `Người dùng #${entry.changedBy}`}</span></div><p>{entry.note || "Không có ghi chú"}</p><time>{dateTime(entry.createdAt)}</time></li>)}</ol></section> : null}


          </div>
        </Modal>
      ) : null}
      {canCreateSupplierReturn && view === "supplierReturn" ? <SupplierReturnWorkspace can={can} loading={loading} setMessage={setMessage} setError={setError} /> : null}
    </section>
  );
}

