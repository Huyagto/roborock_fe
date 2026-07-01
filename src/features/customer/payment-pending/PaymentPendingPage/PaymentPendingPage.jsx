"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { customerApi } from "@/features/customer/api/customerApi";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import PaymentInfoGrid from "../components/PaymentInfoGrid";
import PaymentStatusCard from "../components/PaymentStatusCard";
import styles from "./PaymentPendingPage.module.css";

function formatVnd(value) {
  return `${Number(value || 0).toLocaleString("vi-VN")} VND`;
}

const REDIRECTABLE_STATUSES = new Set([
  "PENDING_CONFIRMATION",
  "CONFIRMED",
  "PREPARING",
  "READY_TO_SHIP",
  "SHIPPING",
  "DELIVERED",
]);

export default function PaymentPendingPage({ initialOrderId = "" }) {
  const router = useRouter();
  const [orderId] = useState(() => String(initialOrderId || ""));
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState(orderId ? "loading" : "missing");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return undefined;

    let cancelled = false;

    async function loadOrder() {
      setStatus("loading");
      setError("");

      try {
        const data = await customerApi.getOnlineOrder(orderId);
        if (!cancelled) {
          if (REDIRECTABLE_STATUSES.has(data?.status)) {
            router.replace(`/payment-success?orderId=${data?.id || orderId}`);
            return;
          }

          setOrder(data);
          setStatus("ready");
        }
      } catch (nextError) {
        if (!cancelled) {
          setError(nextError?.message || "Không tải được thông tin đơn hàng.");
          setStatus("error");
        }
      }
    }

    loadOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId, router]);

  function handleViewOrder() {
    router.push("/notifications");
  }

  function handleRefresh() {
    window.location.reload();
  }

  const orderRef = order?.id ? `#${order.id}` : orderId ? `#${orderId}` : "-";
  const totalAmount = order?.totalAmount != null ? formatVnd(order.totalAmount) : "-";

  return (
    <>
      <CustomerNavbar />

      <main className={styles.pendingPage}>
        <div className={styles.pendingLayout}>
          <PaymentStatusCard
            orderRef={orderRef}
            totalAmount={totalAmount}
            status={order?.status || "PENDING_CONFIRMATION"}
            isLoading={status === "loading"}
            error={error}
            onViewOrder={handleViewOrder}
            onRefresh={handleRefresh}
          />
          <PaymentInfoGrid />
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
