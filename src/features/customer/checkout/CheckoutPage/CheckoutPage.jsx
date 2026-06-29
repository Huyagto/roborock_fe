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
import {
  CHECKOUT_BRANCH,
  CHECKOUT_ITEMS,
  CHECKOUT_SHIPPING,
  getCheckoutTotals,
} from "../data/checkoutData";
import styles from "./CheckoutPage.module.css";

export default function CheckoutPage() {
  const [selectedPayment, setSelectedPayment] = useState("credit-card");

  const totals = getCheckoutTotals(CHECKOUT_ITEMS);

  function handleConfirm() {
    // Order confirmation handler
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
                shipping={CHECKOUT_SHIPPING}
                onEdit={() => {}}
              />
              <CheckoutBranchInfo
                branch={CHECKOUT_BRANCH}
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
              items={CHECKOUT_ITEMS}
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
