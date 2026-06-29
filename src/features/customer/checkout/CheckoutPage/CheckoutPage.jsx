"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { customerApi } from "@/features/customer/api/customerApi";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import {
  CHECKOUT_BRANCH_STORAGE_KEY,
  readJsonStorage,
} from "@/features/customer/checkout/checkoutStorage";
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

function getInitialShipping() {
  const user = readJsonStorage("auth_user", {});

  return {
    name: user?.fullName || user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    address: user?.address || "",
  };
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const [selectedPayment, setSelectedPayment] = useState("COD");
  const [shipping, setShipping] = useState(getInitialShipping);
  const [branch] = useState(() => readJsonStorage(CHECKOUT_BRANCH_STORAGE_KEY));
  const [submitStatus, setSubmitStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");

  const totals = getCheckoutTotals(items);

  const canConfirm = Boolean(
    items.length &&
      branch?.id &&
      shipping.name.trim() &&
      shipping.phone.trim() &&
      shipping.address.trim() &&
      submitStatus !== "submitting"
  );

  async function handleConfirm() {
    if (!canConfirm) return;

    setSubmitStatus("submitting");
    setSubmitError("");

    try {
      const order = await customerApi.createOnlineOrder({
        branchId: branch.id,
        paymentMethod: selectedPayment,
        shipping,
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.qty,
        })),
      });

      clearCart();
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(CHECKOUT_BRANCH_STORAGE_KEY);
      }
      router.push(`/payment-pending?orderId=${order.id}`);
    } catch (error) {
      setSubmitError(error?.message || "Không thể tạo đơn hàng. Vui lòng thử lại.");
      setSubmitStatus("error");
    }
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
                onChange={setShipping}
              />
              <CheckoutBranchInfo
                branch={branch}
                onEdit={() => router.push("/select-branch")}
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
              disabled={!canConfirm}
              isSubmitting={submitStatus === "submitting"}
              error={submitError}
            />
            <CheckoutWarrantyBanner />
          </aside>
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
