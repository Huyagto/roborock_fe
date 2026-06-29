"use client";

import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import PaymentInfoGrid from "../components/PaymentInfoGrid";
import PaymentStatusCard from "../components/PaymentStatusCard";
import styles from "./PaymentPendingPage.module.css";

const MOCK_ORDER = {
  ref: "#RP-88219",
  total: "37.490.000 VNĐ",
};

export default function PaymentPendingPage() {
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
            orderRef={MOCK_ORDER.ref}
            totalAmount={MOCK_ORDER.total}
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
