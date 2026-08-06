"use client";

import { useState } from "react";

import OrderSummaryBar from "../../../ui/error/order-summary-bar/OrderSummaryBar";
import PaymentErrorCard from "../../../ui/error/payment-error-card/PaymentErrorCard";
import styles from "../../../styles/error/payment-error-page/PaymentErrorPage.module.css";

export default function PaymentErrorPage() {
  const [failedOrder] = useState(() => {
    if (typeof window === "undefined") {
      return {
        reference: "-",
        totalAmount: "-",
        product: "-",
        status: "Chờ xác nhận",
      };
    }

    const searchParams = new URLSearchParams(window.location.search);
    return {
      reference: searchParams.get("orderRef") || searchParams.get("reference") || "-",
      totalAmount: searchParams.get("total") || "-",
      product: searchParams.get("product") || "-",
      status: searchParams.get("status") || "Chờ xác nhận",
    };
  });

  function handleRetry() {
    window.location.href = "/checkout?payment=failed";
  }

  function handleCancel() {
    window.location.href = "/checkout?payment=cancelled";
  }

  return (
    <main className={styles.errorPage}>
      <div className={styles.errorLayout}>
        <PaymentErrorCard onRetry={handleRetry} onCancel={handleCancel} />
        <OrderSummaryBar
          reference={failedOrder.reference}
          totalAmount={failedOrder.totalAmount}
          product={failedOrder.product}
          status={failedOrder.status}
        />
      </div>
    </main>
  );
}
