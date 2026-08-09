"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { getOnlineOrder } from "@/features/orders/logic/api/ordersGateway";
import { normalizeVietnameseText } from "@/shared/lib/textNormalization";
import InventoryEvidenceInput from "@/shared/ui/operations/InventoryEvidenceInput";

import OrderItemsCard from "../../ui/order-items-card/OrderItemsCard";
import {
  formatOrderDate,
  formatVnd,
  getStatusBadgeColor,
  getStatusMeta,
  PRODUCT_IMAGE_FALLBACK,
} from "../../logic/utils/orderStatus";
import { getOrderPaymentSummary } from "../../logic/utils/orderPayment";
import styles from "../../styles/order-detail-page/OrderDetailPage.module.css";

const ORDER_STEPS = [
  { key: "PENDING_CONFIRMATION", label: "Chờ xác nhận" },
  { key: "CONFIRMED", label: "Đã xác nhận" },
  { key: "PREPARING", label: "Đang chuẩn bị hàng" },
  { key: "READY_TO_SHIP", label: "Sẵn sàng giao" },
  { key: "SHIPPING", label: "Đang giao" },
  { key: "DELIVERED", label: "Đã giao" },
  { key: "CANCELLED", label: "Đã hủy" },
];

function mapOrderItems(order) {
  if (!Array.isArray(order?.items)) return [];

  return order.items.map((item, index) => ({
    id: item?.id || `${order?.id || "order"}-${index}`,
    name: item?.product?.name || item?.name || "Sản phẩm",
    sku: item?.product?.sku || item?.sku || "",
    quantity: Number(item?.quantity ?? item?.qty ?? 0),
    price: Number(item?.price || 0),
    image:
      item?.product?.thumbnail ||
      item?.product?.images?.[0]?.imageUrl ||
      item?.product?.image ||
      item?.product?.thumbnailUrl ||
      item?.image ||
      PRODUCT_IMAGE_FALLBACK,
  }));
}

function parseShippingAddress(order) {
  const shipping = order?.shipping || order?.shippingInfo || {};
  const parts = String(order?.shippingAddress || "")
    .split("|")
    .map((part) => part.trim());

  return {
    name: shipping?.name || order?.customerName || order?.recipientName || parts[0] || "Chưa cập nhật",
    phone: shipping?.phone || order?.customerPhone || parts[1] || "Chưa cập nhật",
    address: shipping?.address || order?.address || parts[3] || order?.shippingAddress || "Chưa cập nhật",
  };
}

function InfoRow({ label, children }) {
  return (
    <div className={styles.infoRow}>
      <span>{label}</span>
      <strong>{children || "Chưa cập nhật"}</strong>
    </div>
  );
}

function OrderTimeline({ status }) {
  const currentIndex = ORDER_STEPS.findIndex((step) => step.key === status);
  const isCancelled = status === "CANCELLED";

  return (
    <section className={styles.timelineCard} aria-label="Tiến trình đơn hàng">
      <div className={styles.sectionHeading}>
        <div>
          <span className={styles.eyebrow}>TIẾN TRÌNH</span>
          <h2>Trạng thái đơn hàng</h2>
        </div>
        <p>{isCancelled ? "Đơn hàng đã dừng xử lý." : "Theo dõi hành trình đơn hàng của bạn."}</p>
      </div>

      <ol className={styles.timeline}>
        {ORDER_STEPS.map((step, index) => {
          const isActive = step.key === status;
          const isComplete = !isCancelled && index < currentIndex;
          const isMutedCancelled = step.key === "CANCELLED" && !isCancelled;
          return (
            <li
              key={step.key}
              className={`${styles.timelineStep} ${isActive ? styles.activeStep : ""} ${
                isComplete ? styles.completeStep : ""
              } ${isMutedCancelled ? styles.cancelStep : ""}`}
            >
              <span className={styles.stepDot}>{isComplete ? "✓" : index + 1}</span>
              <span className={styles.stepLabel}>{step.label}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function OrderDetailPage({ orderId }) {
  const router = useRouter();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    if (!orderId) return undefined;

    let cancelled = false;
    async function loadOrder({ showLoading = false } = {}) {
      if (showLoading) setStatus("loading");
      try {
        const data = await getOnlineOrder(orderId);
        const nextOrder = data?.order || data;
        if (!cancelled) {
          setOrder(nextOrder || null);
          setStatus(nextOrder ? "ready" : "error");
        }
      } catch {
        if (!cancelled && showLoading) setStatus("error");
      }
    }

    loadOrder({ showLoading: true });
    const refreshFromRealtime = (event) => {
      if (["customer.changed", "workbench.changed", "payment.changed"].includes(event.detail?.type)) loadOrder();
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") loadOrder();
    };
    window.addEventListener("robo:realtime", refreshFromRealtime);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      cancelled = true;
      window.removeEventListener("robo:realtime", refreshFromRealtime);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [orderId]);

  const items = useMemo(() => mapOrderItems(order), [order]);
  const shipping = useMemo(() => parseShippingAddress(order), [order]);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = Number(order?.shippingFee || 0);
  const vat = Number(order?.vat ?? order?.taxAmount ?? 0);
  const total = Number(order?.totalAmount ?? subtotal + shippingFee + vat);
  const paymentSummary = getOrderPaymentSummary(order);
  const viewStatus = orderId ? status : "error";
  const meta = getStatusMeta(order?.status);
  const badgeColor = getStatusBadgeColor(order?.status);
  const orderCode = order?.code || order?.id || orderId || "-";

  return (
    <main className={styles.page}>
      <div className={styles.container}>
          {viewStatus === "loading" ? (
            <div className={styles.loadingState} aria-label="Đang tải chi tiết đơn hàng">
              <div className={`${styles.skeleton} ${styles.skeletonHero}`} />
              <div className={`${styles.skeleton} ${styles.skeletonTimeline}`} />
              <div className={styles.skeletonGrid}>
                <div className={`${styles.skeleton} ${styles.skeletonBody}`} />
                <div className={`${styles.skeleton} ${styles.skeletonSide}`} />
              </div>
            </div>
          ) : viewStatus === "error" ? (
            <section className={styles.errorState}>
              <div className={styles.errorIcon}>!</div>
              <h1>Không thể tải đơn hàng</h1>
              <p>Đơn hàng không tồn tại hoặc đã có lỗi xảy ra. Vui lòng thử lại sau.</p>
              <button type="button" onClick={() => router.push("/orders")}>Quay lại đơn hàng</button>
            </section>
          ) : (
            <>
              <nav className={styles.breadcrumbs} aria-label="breadcrumb">
                <button type="button" onClick={() => router.push("/orders")}>Đơn hàng của tôi</button>
                <span>/</span>
                <span>{orderCode}</span>
              </nav>

              <header className={styles.hero}>
                <div>
                  <span className={styles.eyebrow}>CHI TIẾT ĐƠN HÀNG</span>
                  <h1>Đơn hàng {orderCode}</h1>
                  <div className={styles.heroMeta}>
                    <span className={styles.badge} style={{ background: badgeColor.background, color: badgeColor.color }}>
                      {meta.label}
                    </span>
                    <span>Đặt ngày {formatOrderDate(order?.createdAt)}</span>
                  </div>
                </div>
                <div className={styles.heroTotal}>
                  <span>Tổng thanh toán</span>
                  <strong>{formatVnd(total)}</strong>
                </div>
              </header>

              <OrderTimeline status={order?.status} />

              <div className={styles.contentGrid}>
                <div className={styles.mainColumn}>
                  <OrderItemsCard items={items} />

                  <div className={styles.infoGrid}>
                    <section className={styles.card}>
                      <div className={styles.cardHeader}><div><span className={styles.eyebrow}>GIAO HÀNG</span><h2>Thông tin nhận hàng</h2></div></div>
                      <div className={styles.infoList}>
                        <InfoRow label="Người nhận">{shipping.name}</InfoRow>
                        <InfoRow label="Số điện thoại">{shipping.phone}</InfoRow>
                        <InfoRow label="Địa chỉ">{shipping.address}</InfoRow>
                        <InfoRow label="Chi nhánh xử lý">{normalizeVietnameseText(order?.branch?.name)}</InfoRow>
                      </div>
                    </section>

                    <section className={styles.card}>
                      <div className={styles.cardHeader}><div><span className={styles.eyebrow}>VẬN CHUYỂN</span><h2>Thông tin vận đơn</h2></div></div>
                      <div className={styles.infoList}>
                        <InfoRow label="Đơn vị vận chuyển">{order?.shippingProvider}</InfoRow>
                        <InfoRow label="Mã vận đơn">{order?.shippingOrderCode}</InfoRow>
                        <InfoRow label="Phí vận chuyển">{formatVnd(shippingFee)}</InfoRow>
                        <div className={styles.infoRow}>
                          <span>Theo dõi</span>
                          {order?.status === "SHIPPING" && order?.trackingUrl ? <a href={order.trackingUrl} target="_blank" rel="noreferrer">Mở trang theo dõi ↗</a> : <strong>Chưa có liên kết</strong>}
                        </div>
                      </div>
                      {order?.outboundEvidenceUrl ? (
                        <InventoryEvidenceInput
                          allowUpload={false}
                          label="Ảnh minh chứng xuất kho"
                          existingEvidence={[order.outboundEvidenceUrl]}
                        />
                      ) : null}
                    </section>
                  </div>
                </div>

                <aside className={`${styles.card} ${styles.paymentCard}`}>
                  <div className={styles.cardHeader}><div><span className={styles.eyebrow}>THANH TOÁN</span><h2>Tóm tắt đơn hàng</h2></div></div>
                  <div className={styles.summaryRows}>
                    <InfoRow label="Giá">{formatVnd(subtotal)}</InfoRow>
                    {vat > 0 ? <InfoRow label="VAT">{formatVnd(vat)}</InfoRow> : null}
                    <InfoRow label="Phí vận chuyển">{formatVnd(shippingFee)}</InfoRow>
                  </div>
                  <div className={styles.grandTotal}><span>Tổng thanh toán</span><strong>{formatVnd(total)}</strong></div>
                  <div className={styles.paymentDetails}>
                    <InfoRow label="Hình thức thanh toán">{paymentSummary.paymentMethodLabel}</InfoRow>
                    {paymentSummary.isCod ? (
                      <>
                        <div className={styles.codPaymentAmounts}>
                          <div>
                            <span>Khách đã cọc</span>
                            <strong>{formatVnd(paymentSummary.paidDepositAmount)}</strong>
                          </div>
                          <div className={styles.codAmountDue}>
                            <span>Thanh toán khi nhận hàng</span>
                            <strong>{formatVnd(paymentSummary.codAmountDue)}</strong>
                          </div>
                        </div>
                        <InfoRow label="Cọc qua">{paymentSummary.depositProviderLabel}</InfoRow>
                        <InfoRow label="Trạng thái tiền cọc">{paymentSummary.depositStatusLabel}</InfoRow>
                      </>
                    ) : (
                      <>
                        <InfoRow label="Trạng thái thanh toán">{paymentSummary.paymentStatusLabel}</InfoRow>
                        <InfoRow label="Đã thanh toán">{formatVnd(paymentSummary.paidAmount)}</InfoRow>
                      </>
                    )}
                    <InfoRow label="Trạng thái đơn hàng">{meta.label}</InfoRow>
                  </div>
                  <button className={styles.backButton} type="button" onClick={() => router.push("/orders")}>← Quay lại danh sách</button>
                </aside>
              </div>
            </>
          )}
      </div>
    </main>
  );
}
