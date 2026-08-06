"use client";

import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import CheckoutBranchInfo from "../../ui/CheckoutBranchInfo";
import CheckoutOrderSummary from "../../ui/CheckoutOrderSummary";
import CheckoutPaymentMethods from "../../ui/CheckoutPaymentMethods";
import CheckoutShippingInfo from "../../ui/CheckoutShippingInfo";
import CheckoutStepper from "../../ui/CheckoutStepper";
import CheckoutTrustBadges from "../../ui/CheckoutTrustBadges";
import CheckoutWarrantyBanner from "../../ui/CheckoutWarrantyBanner";
import useCheckoutController from "../../logic/checkout-page/useCheckoutController";
import styles from "../../styles/checkout-page/CheckoutPage.module.css";

export default function CheckoutPage() {
  const checkout = useCheckoutController();

  if (checkout.authLoading || checkout.cartLoading) return <AppRouteLoading variant="customer" fullscreen />;
  if (!checkout.isAuthenticated) {
    return <main className={styles.authRequiredState}><h1>Đăng nhập để tiếp tục thanh toán</h1><p>Giỏ hàng của bạn vẫn được lưu trên thiết bị này.</p></main>;
  }

  return (
    <main className={styles.checkoutPage}>
      <div className={styles.checkoutLayout}>
        <section className={styles.checkoutFlow} aria-labelledby="checkout-title">
          <h2 id="checkout-title" className={styles.pageTitle}>Thanh toán</h2>
          <div className={styles.stepperWrap}><CheckoutStepper currentStep={2} /></div>
          <div className={styles.cardsStack}>
            <CheckoutShippingInfo
              shipping={checkout.shipping}
              onChange={checkout.handleShippingChange}
              profiles={checkout.profiles}
              selectedProfileId={checkout.selectedProfileId}
              profileLoading={checkout.profileLoading}
              profileError={checkout.profileError}
              useCustomShipping={checkout.useCustomShipping}
              onSelectProfile={checkout.handleSelectProfile}
              onUseCustomShipping={checkout.handleUseCustomShipping}
            />
          </div>
          <CheckoutPaymentMethods selected={checkout.selectedPayment} onSelect={checkout.setSelectedPayment} codDepositProvider={checkout.codDepositProvider} onDepositProviderChange={checkout.setCodDepositProvider} />
          <div className={styles.trustBadgesWrap}><CheckoutTrustBadges /></div>
        </section>
        <aside className={styles.checkoutSidebar}>
          <CheckoutOrderSummary
            items={checkout.items}
            totals={checkout.totals}
            paymentMethod={checkout.selectedPayment}
            onConfirm={checkout.handleConfirm}
            disabled={!checkout.canConfirm}
            isSubmitting={checkout.submitStatus === "submitting"}
            isLoading={checkout.cartLoading}
            error={checkout.submitError}
            blockReason={!checkout.canConfirm && checkout.submitStatus !== "submitting" ? checkout.blockReason : ""}
          />
          <CheckoutBranchInfo branch={checkout.branch} loading={checkout.branchLoading} error={checkout.branchError} />
          <CheckoutWarrantyBanner />
        </aside>
      </div>
    </main>
  );
}
