"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getOrderPaymentSummary } from "@/features/orders/logic/utils/orderPayment";
import { shippingApi } from "@/features/shipping/logic/api/shippingApi";
import { formatNumber } from "@/shared/lib/formatters";
import styles from "./shipper.module.css";

function money(value) {
  return formatNumber(value);
}

function getRecipient(order) {
  const rawAddress = String(order.shippingAddress || "");
  if (!rawAddress.includes("|")) {
    return {
      name: order.customer?.fullName || "Khách hàng",
      phone: order.customer?.phone || "-",
      address: rawAddress || "-",
    };
  }

  const [name = "", phone = "", , ...addressParts] = rawAddress
    .split("|")
    .map((part) => part.trim());
  return {
    name: name || order.customer?.fullName || "Khách hàng",
    phone: order.customer?.phone || phone || "-",
    address: addressParts.join(" | ") || "-",
  };
}

export default function ShipperPage() {
  const [orders, setOrders] = useState([]);
  const [completedOrders, setCompletedOrders] = useState([]);
  const [trackingCode, setTrackingCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState(null);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await shippingApi.listMockOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (nextError) {
      setOrders([]);
      setError(nextError.message || "Khong the tai danh sach giao hang.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTrackingCode(new URLSearchParams(window.location.search).get("code") || "");
      loadOrders()
        .catch((nextError) => setError(nextError.message || "Không thể tải danh sách giao hàng."))
        .finally(() => setLoading(false));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadOrders]);

  const visibleOrders = useMemo(() => {
    const allOrders = [...completedOrders, ...orders];
    if (!trackingCode) return allOrders;
    return allOrders.filter((order) => order.shippingOrderCode === trackingCode);
  }, [completedOrders, orders, trackingCode]);

  async function completeOrder(order) {
    setCompletingId(order.id);
    setError("");
    try {
      const delivered = await shippingApi.completeMockOrder(order.id);
      setCompletedOrders((current) => [delivered, ...current.filter((item) => item.id !== delivered.id)]);
      await loadOrders();
    } catch (nextError) {
      setError(nextError.message || "Không thể hoàn thành giao hàng.");
    } finally {
      setCompletingId(null);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>MOCK_GHN</p>
          <h1>Đơn đang giao</h1>
          <p>Trang mô phỏng bàn giao và hoàn thành vận chuyển.</p>
        </div>
        <span className={styles.count}>{orders.length} đơn đang giao</span>
      </header>

      {trackingCode ? <p className={styles.filter}>Vận đơn đang xem: <strong>{trackingCode}</strong></p> : null}
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      {loading ? <p className={styles.state}>Đang tải danh sách vận đơn...</p> : null}

      <section className={styles.grid}>
        {!loading && visibleOrders.map((order) => {
          const recipient = getRecipient(order);
          const paymentSummary = getOrderPaymentSummary(order);
          const collectionAmount = paymentSummary.amountOutstanding;
          const delivered = order.status === "DELIVERED";
          const highlighted = trackingCode && order.shippingOrderCode === trackingCode;
          return (
            <article key={order.id} className={`${styles.card} ${highlighted ? styles.highlighted : ""}`}>
              <div className={styles.cardHeader}>
                <div>
                  <span className={styles.label}>Mã vận đơn</span>
                  <strong>{order.shippingOrderCode}</strong>
                  <small>Đơn #{order.id}</small>
                </div>
                <span className={`${styles.badge} ${delivered ? styles.delivered : ""}`}>
                  {delivered ? "Đã giao" : "SHIPPING"}
                </span>
              </div>

              <dl className={styles.details}>
                <div><dt>Người nhận</dt><dd>{recipient.name}</dd></div>
                <div><dt>Số điện thoại</dt><dd>{recipient.phone}</dd></div>
                <div><dt>Địa chỉ</dt><dd>{recipient.address}</dd></div>
                <div><dt>Chi nhánh gửi</dt><dd>{order.branch?.name || "-"}</dd></div>
                <div className={styles.collectionAmount}>
                  <dt>Tiền cần thu khách</dt>
                  <dd>{money(collectionAmount)} đ</dd>
                </div>
              </dl>

              <div className={styles.items}>
                <span className={styles.label}>Sản phẩm</span>
                {(order.items || []).map((item) => (
                  <div key={item.id} className={styles.item}>
                    <span>{item.product?.name || item.product?.sku || "Sản phẩm"}</span>
                    <strong>x{item.quantity}</strong>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => completeOrder(order)}
                disabled={delivered || completingId === order.id}
              >
                {delivered ? "Đã giao" : completingId === order.id ? "Đang cập nhật..." : "Hoàn thành giao hàng"}
              </button>
            </article>
          );
        })}
      </section>

      {!loading && !visibleOrders.length ? (
        <p className={styles.state}>Không có vận đơn đang giao phù hợp.</p>
      ) : null}
    </main>
  );
}
