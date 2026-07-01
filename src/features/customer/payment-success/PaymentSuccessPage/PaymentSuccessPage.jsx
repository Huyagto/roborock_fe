"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { customerApi } from "@/features/customer/api/customerApi";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import DeliveryInfoPanel from "../components/DeliveryInfoPanel/DeliveryInfoPanel";
import OrderDetailsCard from "../components/OrderDetailsCard/OrderDetailsCard";
import SuccessActions from "../components/SuccessActions/SuccessActions";
import SuccessHero from "../components/SuccessHero/SuccessHero";
import styles from "./PaymentSuccessPage.module.css";

function mapOrderItems(order) {
  if (!Array.isArray(order?.items)) return [];

  return order.items.map((item, index) => ({
    id: item.id || `${order.id}-${index}`,
    name: item.product?.name || "-",
    variant: item.variant || item.product?.variant || "",
    qty: item.quantity || 0,
    price: item.price,
    image: item.product?.image || item.product?.thumbnailUrl || "",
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
        const data = await customerApi.getOnlineOrder(orderId);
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

  const orderCode = order?.id ? `#${order.id}` : orderId ? `#${orderId}` : "-";

  return (
    <>
      <CustomerNavbar />

      <main className={styles.successPage}>
        <SuccessHero orderCode={orderCode} />

        <div className={styles.contentGrid}>
          <OrderDetailsCard
            items={mapOrderItems(order)}
            paymentMethod={order?.paymentMethod}
            totalAmount={order?.totalAmount}
          />
          <DeliveryInfoPanel
            createdAt={order?.createdAt}
            status={order?.status}
            branch={order?.branch}
          />
        </div>

        {status === "error" ? (
          <p className={styles.errorText}>
            Không thể tải chi tiết đơn hàng. Vui lòng kiểm tra lại trong mục thông báo của bạn.
          </p>
        ) : null}

        <SuccessActions onTrackOrder={handleTrackOrder} onContinueShopping={handleContinueShopping} />
      </main>

      <CustomerFooter />
    </>
  );
}
