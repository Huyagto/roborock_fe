"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { getOnlineOrder } from "@/features/orders/logic/api/ordersGateway";
import { getOrderPaymentSummary } from "@/features/orders/logic/utils/orderPayment";

import DeliveryInfoPanel from "../delivery-info-panel/DeliveryInfoPanel";
import OrderDetailsCard from "../../../ui/success/order-details-card/OrderDetailsCard";
import SuccessActions from "../../../ui/success/success-actions/SuccessActions";
import SuccessHero from "../../../ui/success/success-hero/SuccessHero";
import styles from "../../../styles/success/payment-success-page/PaymentSuccessPage.module.css";

function mapOrderItems(order) {
  if (!Array.isArray(order?.items)) return [];

  return order.items.map((item, index) => ({
    id: item.id || `${order.id}-${index}`,
    name: item.product?.name || "-",
    variant: item.variant || item.product?.variant || "",
    qty: item.quantity || 0,
    price: item.price,
    image:
      item?.product?.thumbnail ||
      item?.product?.images?.[0]?.imageUrl ||
      item?.product?.images?.[0]?.url ||
      item?.product?.image ||
      item?.product?.thumbnailUrl ||
      item?.image ||
      "",
  }));
}

export default function PaymentSuccessPage({ initialOrderId = "" }) {
  const router = useRouter();
  const [orderId] = useState(() => String(initialOrderId || ""));
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState(orderId ? "loading" : "missing");

  useEffect(() => {
    if (!orderId) return undefined;

    let cancelled = false;

    async function loadOrder() {
      setStatus("loading");

      try {
        const data = await getOnlineOrder(orderId);
        if (!cancelled) {
          setOrder(data);
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    loadOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  function handleTrackOrder() {
    router.push(orderId ? `/orders/${orderId}` : "/orders");
  }

  function handleContinueShopping() {
    router.push("/products");
  }

  const isLoading = status === "loading";
  const items = useMemo(() => mapOrderItems(order), [order]);
  const paymentSummary = useMemo(() => getOrderPaymentSummary(order), [order]);
  const orderCode = isLoading ? "" : order?.code || "Đang cập nhật";

  return (
    <main className={styles.successPage}>
      <SuccessHero orderCode={orderCode} isLoading={isLoading} />

      <div className={styles.contentGrid}>
        <OrderDetailsCard
          items={items}
          paymentMethod={order?.paymentMethod}
          totalAmount={order?.totalAmount}
          paymentSummary={paymentSummary}
          isLoading={isLoading}
        />
        <DeliveryInfoPanel
          createdAt={order?.createdAt}
          status={order?.status}
          branch={order?.branch}
          isLoading={isLoading}
        />
      </div>

      {status === "error" ? (
        <p className={styles.errorText}>
          Không thể tải chi tiết đơn hàng ngay lúc này. Vui lòng kiểm tra lại trong mục đơn hàng của bạn.
        </p>
      ) : null}

      <SuccessActions onTrackOrder={handleTrackOrder} onContinueShopping={handleContinueShopping} />
    </main>
  );
}
