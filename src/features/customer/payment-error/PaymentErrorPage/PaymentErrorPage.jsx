"use client";

import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import PaymentErrorCard from "../components/PaymentErrorCard/PaymentErrorCard";
import OrderSummaryBar from "../components/OrderSummaryBar/OrderSummaryBar";
import styles from "./PaymentErrorPage.module.css";

const MOCK_FAILED_ORDER = {
  reference: "#RP-992104",
  totalAmount: "$2,499.00",
  product: "X10 Ultra Vacuum",
  status: "Pending",
};

export default function PaymentErrorPage() {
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
            reference={MOCK_FAILED_ORDER.reference}
            totalAmount={MOCK_FAILED_ORDER.totalAmount}
            product={MOCK_FAILED_ORDER.product}
            status={MOCK_FAILED_ORDER.status}
          />
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
