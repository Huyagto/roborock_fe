"use client";

import { useState } from "react";

import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import OrderSummaryBar from "../components/OrderSummaryBar/OrderSummaryBar";
import PaymentErrorCard from "../components/PaymentErrorCard/PaymentErrorCard";
import styles from "./PaymentErrorPage.module.css";

export default function PaymentErrorPage() {
  const [failedOrder] = useState(() => {
    if (typeof window === "undefined") {
      return {
        reference: "-",
        totalAmount: "-",
        product: "-",
        status: "Pending",
      };
    }

    const searchParams = new URLSearchParams(window.location.search);
    return {
      reference: searchParams.get("orderRef") || searchParams.get("reference") || "-",
      totalAmount: searchParams.get("total") || "-",
      product: searchParams.get("product") || "-",
      status: searchParams.get("status") || "Pending",
    };
  });

  function handleRetry() {
    window.history.back();
  }

  function handleCancel() {
    window.location.href = "/";
  }

  return (
    <>
      <CustomerNavbar />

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

      <CustomerFooter />
    </>
  );
}
