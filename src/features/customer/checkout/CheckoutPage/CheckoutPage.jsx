"use client";

import { useState } from "react";

import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";

import CheckoutBranchInfo from "../components/CheckoutBranchInfo";
import CheckoutOrderSummary from "../components/CheckoutOrderSummary";
import CheckoutPaymentMethods from "../components/CheckoutPaymentMethods";
import CheckoutShippingInfo from "../components/CheckoutShippingInfo";
import CheckoutStepper from "../components/CheckoutStepper";
import CheckoutTrustBadges from "../components/CheckoutTrustBadges";
import CheckoutWarrantyBanner from "../components/CheckoutWarrantyBanner";
import styles from "./CheckoutPage.module.css";

function getCheckoutTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return { subtotal };
}

export default function CheckoutPage() {
  const [selectedPayment, setSelectedPayment] = useState("credit-card");
  const [items] = useState([]);
  const [shipping] = useState(null);
  const [branch] = useState(null);

  const totals = getCheckoutTotals(items);

  function handleConfirm() {
    if (!items.length) return;
  }

  return (
    <>
      <CustomerNavbar />

      <main className={styles.checkoutPage}>
        <div className={styles.checkoutLayout}>
          <section className={styles.checkoutFlow} aria-labelledby="checkout-title">
            <h2 id="checkout-title" className={styles.pageTitle}>
              Thanh toán
            </h2>

            <div className={styles.stepperWrap}>
              <CheckoutStepper currentStep={2} />
            </div>

            <div className={styles.cardsStack}>
              <CheckoutShippingInfo
                shipping={shipping}
                onEdit={() => {}}
              />
              <CheckoutBranchInfo
                branch={branch}
                onEdit={() => {}}
              />
            </div>

            <CheckoutPaymentMethods
              selected={selectedPayment}
              onSelect={setSelectedPayment}
            />

            <div className={styles.trustBadgesWrap}>
              <CheckoutTrustBadges />
            </div>
          </section>

          <aside className={styles.checkoutSidebar}>
            <CheckoutOrderSummary
              items={items}
              totals={totals}
              onConfirm={handleConfirm}
            />
            <CheckoutWarrantyBanner />
          </aside>
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
