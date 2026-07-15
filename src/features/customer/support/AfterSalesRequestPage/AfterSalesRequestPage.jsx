"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/features/auth/components/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import styles from "./AfterSalesRequestPage.module.css";

const initialForm = { orderId: "", orderItemId: "", type: "WARRANTY", componentType: "MAIN_DEVICE", requestedQuantity: 1, serialNumber: "", originalBoxIntact: false, sealIntact: true, unauthorizedRepair: false, reason: "", evidenceUrl: "" };

export default function AfterSalesRequestPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState([]);
  const [cases, setCases] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setBusy(true);
    try {
      const [orderData, caseData] = await Promise.all([customerApi.listOrders({ limit: 50, page: 1 }), customerApi.listAfterSalesCases()]);
      const eligibleOrders = (orderData.items || orderData || []).filter((order) => order.status === "DELIVERED");
      setOrders(eligibleOrders);
      setForm((current) => current.orderId || !eligibleOrders[0] ? current : { ...current, orderId: String(eligibleOrders[0].id), orderItemId: String(eligibleOrders[0].items?.[0]?.id || "") });
      setCases(caseData || []);
    } catch (nextError) { setError(nextError.message || "Không tải được dữ liệu hậu mãi."); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    if (authLoading) return undefined;
    if (!isAuthenticated) { router.replace(`/login?redirect=${encodeURIComponent("/support/after-sales")}`); return undefined; }
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [authLoading, isAuthenticated, router]);
  const selectedOrder = orders.find((order) => String(order.id) === form.orderId);
  const items = selectedOrder?.items || [];
  const selectedItem = items.find((item) => String(item.id) === form.orderItemId);
  const requiresSerial = form.type === "EXCHANGE" && form.componentType === "MAIN_DEVICE";

  async function confirmSupplierReturn(id, approved) {
    setBusy(true); setError(""); setMessage("");
    try {
      await customerApi.confirmWarrantySupplierReturn(id, approved);
      setMessage(approved ? "Đã xác nhận gửi sản phẩm đến nhà cung cấp." : "Sản phẩm sẽ được chuẩn bị để trả lại cho bạn.");
      await load();
    } catch (nextError) { setError(nextError.message || "Không thể ghi nhận xác nhận của bạn."); setBusy(false); }
  }

  async function confirmHandover(id) {
    setBusy(true); setError("");
    try { await customerApi.confirmWarrantyHandover(id); setMessage("Đã xác nhận nhận sản phẩm và hoàn tất yêu cầu."); await load(); }
    catch (nextError) { setError(nextError.message || "Không thể hoàn tất yêu cầu."); setBusy(false); }
  }

  async function submit(event) {
    event.preventDefault();
    if (!selectedOrder || !selectedItem) return setError("Vui lòng chọn sản phẩm từ đơn đã giao.");
    setBusy(true); setError(""); setMessage("");
    try {
      const created = await customerApi.createAfterSalesCase({ orderId: selectedOrder.id, orderItemId: selectedItem.id, productId: selectedItem.product?.id || selectedItem.productId, type: form.type, componentType: form.componentType, requestedQuantity: Number(form.requestedQuantity), serialNumber: form.serialNumber || undefined, originalBoxIntact: form.originalBoxIntact, sealIntact: form.sealIntact, unauthorizedRepair: form.unauthorizedRepair, reason: form.reason });
      if (form.evidenceUrl) await customerApi.addAfterSalesEvidence(created.id, { type: "CUSTOMER_PROOF", url: form.evidenceUrl });
      setMessage(`Đã gửi yêu cầu ${created.code}.`);
      setForm((current) => ({ ...current, reason: "", serialNumber: "", evidenceUrl: "" }));
      await load();
    } catch (nextError) { setError(nextError.message || "Không thể gửi yêu cầu."); setBusy(false); }
  }

  const sortedCases = useMemo(() => [...cases].sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt)), [cases]);
  if (authLoading || !isAuthenticated) return <main className={styles.page}><p className={styles.hint}>Đang kiểm tra phiên đăng nhập…</p></main>;
  return <main className={styles.page}>
    <header><h1>Bảo hành và đổi sản phẩm</h1><p>Chọn sản phẩm đã mua, khai báo đúng tình trạng và theo dõi tiến trình xử lý. Đổi 1:1 chỉ áp dụng trong 15 ngày đầu khi kỹ thuật xác nhận lỗi nhà sản xuất.</p><Link href="/support/warranty-check">Xem hạn bảo hành từng sản phẩm</Link></header>
    {error ? <p className={styles.error} role="alert">{error}</p> : null}{message ? <p className={styles.success} role="status">{message}</p> : null}
    <div className={styles.layout}>
      <form className={styles.form} onSubmit={submit}>
        <h2>Tạo yêu cầu mới</h2>
        <label>Đơn đã giao<select value={form.orderId} onChange={(event) => { const order = orders.find((item) => String(item.id) === event.target.value); setForm((current) => ({ ...current, orderId: event.target.value, orderItemId: String(order?.items?.[0]?.id || "") })); }}>{orders.map((order) => <option key={order.id} value={order.id}>{order.code || `#${order.id}`} · {new Date(order.deliveredAt || order.createdAt).toLocaleDateString("vi-VN")}</option>)}</select></label>
        <label>Sản phẩm<select value={form.orderItemId} onChange={(event) => setForm((current) => ({ ...current, orderItemId: event.target.value }))}>{items.map((item) => <option key={item.id} value={item.id}>{item.product?.name || `Sản phẩm #${item.productId}`} · tối đa {item.quantity}</option>)}</select></label>
        <div className={styles.row}>
          <label>Loại yêu cầu<select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}><option value="WARRANTY">Bảo hành</option><option value="EXCHANGE">Đổi 1:1</option><option value="RETURN">Trả hàng ngoại lệ</option></select></label>
          <label>Số lượng<input type="number" min="1" max={selectedItem?.quantity || 1} value={form.requestedQuantity} onChange={(event) => setForm((current) => ({ ...current, requestedQuantity: event.target.value }))} /></label>
        </div>
        <label>Bộ phận cần xử lý<select value={form.componentType} onChange={(event) => setForm((current) => ({ ...current, componentType: event.target.value }))}><option value="MAIN_DEVICE">Thiết bị chính · 24 tháng</option><option value="BATTERY">Pin · 12 tháng</option><option value="ACCESSORY">Phụ kiện · 6 tháng</option></select></label>
        <label>Serial {requiresSerial ? "(bắt buộc)" : "(nếu có)"}<input required={requiresSerial} value={form.serialNumber} onChange={(event) => setForm((current) => ({ ...current, serialNumber: event.target.value }))} /></label>
        <fieldset className={styles.checks}><legend>Xác nhận tình trạng</legend><label><input type="checkbox" checked={form.sealIntact} onChange={(event) => setForm((current) => ({ ...current, sealIntact: event.target.checked }))} /> Tem bảo hành/nhà phân phối còn nguyên</label><label><input type="checkbox" checked={form.originalBoxIntact} onChange={(event) => setForm((current) => ({ ...current, originalBoxIntact: event.target.checked }))} /> Hộp nguyên vẹn (bắt buộc khi đổi 1:1)</label><label><input type="checkbox" checked={form.unauthorizedRepair} onChange={(event) => setForm((current) => ({ ...current, unauthorizedRepair: event.target.checked }))} /> Thiết bị từng được sửa ngoài hệ thống O-Tech</label></fieldset>
        {form.type === "RETURN" ? <p className={styles.policyNote}>Chính sách nguồn không quy định trả hàng vì đổi ý. Yêu cầu này sẽ được xem xét như trường hợp ngoại lệ và không bảo đảm hoàn tiền.</p> : null}
        <label>Mô tả lỗi<textarea required minLength="3" value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} /></label>
        <label>URL ảnh/video bằng chứng (tùy chọn)<input type="url" value={form.evidenceUrl} onChange={(event) => setForm((current) => ({ ...current, evidenceUrl: event.target.value }))} /></label>
        <button type="submit" disabled={busy || !orders.length}>{busy ? "Đang xử lý…" : "Gửi yêu cầu"}</button>
        {!orders.length && !busy ? <p className={styles.hint}>Chỉ đơn đã giao mới đủ điều kiện tạo yêu cầu.</p> : null}
      </form>
      <section className={styles.history}><h2>Yêu cầu của tôi</h2>{sortedCases.map((item) => <article key={item.id}><div><strong>{item.code}</strong><span>{item.type}</span></div><p>{item.reason}</p><footer><span>{item.status}</span><time>{new Date(item.requestedAt).toLocaleString("vi-VN")}</time></footer>{item.status === "WAITING_CUSTOMER_SUPPLIER_CONFIRMATION" ? <div className={styles.consentActions}><p>Technical đề xuất gửi sản phẩm hết bảo hành đến nhà cung cấp. Sản phẩm vẫn thuộc sở hữu của bạn và có thể phát sinh chi phí ở giai đoạn sau.</p><button type="button" disabled={busy} onClick={() => confirmSupplierReturn(item.id, true)}>Đồng ý gửi NCC</button><button type="button" disabled={busy} onClick={() => confirmSupplierReturn(item.id, false)}>Không đồng ý, nhận lại máy</button></div> : null}{["READY_TO_RETURN", "READY_TO_DELIVER_REPLACEMENT"].includes(item.status) ? <div className={styles.consentActions}><p>Sản phẩm đã sẵn sàng bàn giao. Chỉ xác nhận sau khi bạn đã nhận đúng máy và serial.</p><button type="button" disabled={busy} onClick={() => confirmHandover(item.id)}>Tôi đã nhận máy</button></div> : null}</article>)}{!sortedCases.length && !busy ? <p className={styles.empty}>Bạn chưa có yêu cầu hậu mãi.</p> : null}</section>
    </div>
  </main>;
}
