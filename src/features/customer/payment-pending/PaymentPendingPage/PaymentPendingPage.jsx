"use client";

import { useState } from "react";

import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import PaymentInfoGrid from "../components/PaymentInfoGrid";
import PaymentStatusCard from "../components/PaymentStatusCard";
import styles from "./PaymentPendingPage.module.css";

export default function PaymentPendingPage() {
  const [order] = useState(() => {
    if (typeof window === "undefined") return { orderRef: "-", totalAmount: "-" };

    const searchParams = new URLSearchParams(window.location.search);
    return {
      orderRef: searchParams.get("orderRef") || searchParams.get("reference") || "-",
      totalAmount: searchParams.get("total") || "-",
    };
  });

  function handleViewOrder() {
    // Navigate to order status
  }

  function handleRefresh() {
    window.location.reload();
  }

  return (
    <>
      <CustomerNavbar />

      <main className={styles.pendingPage}>
        <div className={styles.pendingLayout}>
          <PaymentStatusCard
            orderRef={order.orderRef}
            totalAmount={order.totalAmount}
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
