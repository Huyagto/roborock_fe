"use client";

import { useMemo, useState } from "react";
import { workflowGateway as workflowApi } from "@/features/operational-workflows/logic/api/workflowGateway";
import { formatDateTime, formatNumber } from "@/shared/lib/formatters";
import Modal from "@/shared/ui/overlay/Modal";
import styles from "../../styles/technical/TechnicalWalkInRepairSection.module.css";

const initialForm = { issueCategory: "", reason: "", receivedCondition: "", intakeNote: "", confirmedBringToBranch: false };

export default function TechnicalWalkInRepairSection({ setMessage }) {
  const [query, setQuery] = useState("");
  const [candidate, setCandidate] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [selectedItemId, setSelectedItemId] = useState("");
  const [selectedDeviceCode, setSelectedDeviceCode] = useState("");
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const selectedOrder = useMemo(() => orders.find((item) => `${item.sourceType}-${item.id}` === selectedOrderId) || null, [orders, selectedOrderId]);
  const selectedItem = useMemo(() => selectedOrder?.items.find((item) => String(item.id) === selectedItemId) || null, [selectedItemId, selectedOrder]);
  const coverage = selectedItem?.coverage?.mainDevice;

  function resetAfterCustomer() {
    setOrders([]); setSelectedOrderId(""); setSelectedItemId(""); setSelectedDeviceCode(""); setForm(initialForm); setImage(null);
  }

  async function lookup() {
    setBusy(true); setError(""); setCandidate(null); setCustomer(null); resetAfterCustomer();
    try { setCandidate(await workflowApi.lookupWalkInCustomer(query.trim())); }
    catch (cause) { setError(cause.message || "Không tìm thấy khách hàng theo email này."); }
    finally { setBusy(false); }
  }

  async function selectCustomer() {
    setBusy(true); setError("");
    try { setOrders(await workflowApi.listWalkInCustomerOrders(candidate.id) || []); setCustomer(candidate); }
    catch (cause) { setError(cause.message || "Không tải được đơn hàng của khách hàng."); }
    finally { setBusy(false); }
  }

  async function submit() {
    if (!customer || !selectedOrder || !selectedItem || !selectedDeviceCode) return;
    setBusy(true); setError("");
    try {
      const online = selectedOrder.sourceType === "ONLINE";
      const created = await workflowApi.createWalkInRepair({
        customerId: customer.id,
        orderId: online ? selectedOrder.id : undefined,
        posOrderId: online ? undefined : selectedOrder.id,
        orderItemId: online ? selectedItem.id : undefined,
        posOrderItemId: online ? undefined : selectedItem.id,
        productId: selectedItem.productId,
        deviceCode: selectedDeviceCode,
        requestedQuantity: 1,
        issueCategory: form.issueCategory,
        reason: form.reason,
        receivedCondition: form.receivedCondition,
        intakeNote: form.intakeNote || undefined,
        confirmedBringToBranch: form.confirmedBringToBranch,
      });
      if (image) await workflowApi.uploadAfterSalesEvidenceImage(created.id, image);
      setMessage("Đã tạo phiếu sửa trực tiếp cho khách hàng.");
      window.dispatchEvent(new Event("workbench:workflow-refresh"));
      setCandidate(null); setCustomer(null); setQuery(""); resetAfterCustomer();
    } catch (cause) { setError(cause.message || "Không thể tạo phiếu sửa trực tiếp."); }
    finally { setBusy(false); }
  }

  function closeModal() {
    if (!busy) { setCustomer(null); setSelectedOrderId(""); setSelectedItemId(""); setSelectedDeviceCode(""); setForm(initialForm); setImage(null); }
  }

  const daysRemaining = coverage?.daysRemaining;
  return <section className={styles.section}>
    <header><h2>Tạo phiếu sửa</h2><p>Tìm khách hàng, chọn đơn đã hoàn thành và xác định đúng thiết bị cần tiếp nhận.</p></header>
    {error && !customer ? <p className={styles.error} role="alert">{error}</p> : null}
    <div className={styles.search}><label>Email khách hàng<input type="email" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nhập email khách hàng" /></label><button type="button" disabled={busy || !/^\S+@\S+\.\S+$/.test(query.trim())} onClick={lookup}>{busy ? "Đang tìm..." : "Tìm khách hàng"}</button></div>
    {candidate && !customer ? <div className={styles.customer}><div><strong>{candidate.fullName}</strong><span>{candidate.email}</span><span>{candidate.phone || "Chưa có số điện thoại"}</span><span>{candidate.address || "Chưa có địa chỉ"}</span><span>Trạng thái: {candidate.status}</span></div><button type="button" disabled={busy} onClick={selectCustomer}>Chọn khách hàng</button></div> : null}
    {customer ? <Modal open onClose={closeModal} closeDisabled={busy} closeOnBackdrop={false} title="Tạo phiếu sửa trực tiếp" description={`Khách hàng: ${customer.fullName} · ${customer.email} · ${customer.phone || "Chưa có SĐT"}`} className={styles.modal} bodyClassName={styles.modalBody}>
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      <div className={styles.tableWrap}><table><thead><tr><th>Mã đơn</th><th>Loại</th><th>Hoàn thành</th><th>Chi nhánh bán</th><th>Tổng tiền</th><th>Trạng thái</th><th /></tr></thead><tbody>{orders.map((order) => <tr key={`${order.sourceType}-${order.id}`}><td>{order.code}</td><td>{order.sourceType === "ONLINE" ? "Online" : "POS"}</td><td>{formatDateTime(order.completedAt)}</td><td>{order.branch?.name || "-"}</td><td>{formatNumber(order.totalAmount)} đ</td><td>{order.status}</td><td><button type="button" disabled={busy} onClick={() => { setSelectedOrderId(`${order.sourceType}-${order.id}`); setSelectedItemId(""); setSelectedDeviceCode(""); }}>Chọn đơn</button></td></tr>)}{!orders.length ? <tr><td colSpan="7">Khách hàng chưa có đơn đã hoàn thành và thanh toán thành công.</td></tr> : null}</tbody></table></div>
      {selectedOrder ? <div className={styles.form}>
        <label>Sản phẩm<select value={selectedItemId} onChange={(event) => { setSelectedItemId(event.target.value); setSelectedDeviceCode(""); }}><option value="">Chọn sản phẩm trong đơn</option>{selectedOrder.items.map((item) => <option key={item.id} value={item.id}>{item.product.name} · {item.product.sku} · SL {item.quantity}</option>)}</select></label>
        {selectedItem ? <label>Mã thiết bị<select value={selectedDeviceCode} onChange={(event) => setSelectedDeviceCode(event.target.value)}><option value="">Chọn thiết bị khách mang đến</option>{(selectedItem.deviceUnits || []).map((unit) => <option key={unit.deviceCode} value={unit.deviceCode}>Thiết bị {unit.unitIndex} · {unit.deviceCode}</option>)}</select></label> : null}
        {selectedItem ? <div className={`${styles.coverage} ${coverage?.status === "EXPIRED" ? styles.expired : ""}`}><strong>{coverage?.status === "ACTIVE" ? "Còn bảo hành" : "Đã hết hạn bảo hành"}</strong><span>Ngày mua/hoàn thành: {formatDateTime(selectedOrder.completedAt)}</span><span>Ngày hết hạn: {formatDateTime(coverage?.expiresAt)}</span><span>{daysRemaining >= 0 ? `Còn ${daysRemaining} ngày` : `Đã hết hạn ${Math.abs(daysRemaining)} ngày`}</span></div> : null}
        <label>Lỗi khách phản ánh<input value={form.issueCategory} onChange={(event) => setForm((current) => ({ ...current, issueCategory: event.target.value }))} /></label>
        <label>Mô tả chi tiết<textarea value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} /></label>
        <label>Tình trạng ngoại quan khi nhận<textarea value={form.receivedCondition} onChange={(event) => setForm((current) => ({ ...current, receivedCondition: event.target.value }))} /></label>
        <label>Ghi chú tiếp nhận<textarea value={form.intakeNote} onChange={(event) => setForm((current) => ({ ...current, intakeNote: event.target.value }))} /></label>
        <label>Ảnh tiếp nhận, không bắt buộc<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => setImage(event.target.files?.[0] || null)} /></label>
        {image ? <div className={styles.file}><span>{image.name}</span><button type="button" onClick={() => setImage(null)}>Bỏ ảnh</button></div> : null}
        <label className={styles.confirm}><input type="checkbox" checked={form.confirmedBringToBranch} onChange={(event) => setForm((current) => ({ ...current, confirmedBringToBranch: event.target.checked }))} /><span>Xác nhận khách đã mang đúng thiết bị đến chi nhánh</span></label>
        <button type="button" disabled={busy || !selectedItem || !selectedDeviceCode || form.issueCategory.trim().length < 3 || form.reason.trim().length < 3 || form.receivedCondition.trim().length < 3 || !form.confirmedBringToBranch} onClick={submit}>{busy ? "Đang tạo phiếu..." : "Tạo phiếu sửa trực tiếp"}</button>
      </div> : null}
    </Modal> : null}
  </section>;
}
