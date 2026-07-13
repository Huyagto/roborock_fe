"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import { useAuth } from "@/features/auth/components/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import { getProfiles } from "@/features/customer/profile/api/profileApi";
import { buildBranchLookupQuery, buildOrderShippingPayload, canLookupBranch, getApiErrorMessage, getCheckoutBlockReason, getCheckoutTotals, getContractMismatchError, getInitialShipping, mapPreviewBranch, parseSavedAddress } from "./checkoutModel";
import { checkoutSubmissionSchema } from "./checkoutSchemas";

import CheckoutBranchInfo from "../components/CheckoutBranchInfo";
import CheckoutOrderSummary from "../components/CheckoutOrderSummary";
import CheckoutPaymentMethods from "../components/CheckoutPaymentMethods";
import CheckoutShippingInfo from "../components/CheckoutShippingInfo";
import CheckoutStepper from "../components/CheckoutStepper";
import CheckoutTrustBadges from "../components/CheckoutTrustBadges";
import CheckoutWarrantyBanner from "../components/CheckoutWarrantyBanner";
import styles from "./CheckoutPage.module.css";

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { items, isLoading: cartLoading, clearCart } = useCart();
  const [selectedPayment, setSelectedPayment] = useState("COD");
  const [shipping, setShipping] = useState(getInitialShipping);
  const [submitStatus, setSubmitStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [useCustomShipping, setUseCustomShipping] = useState(true);
  const [branch, setBranch] = useState(null);
  const [branchLoading, setBranchLoading] = useState(false);
  const [branchError, setBranchError] = useState("");
  const [branchLookupRevision, setBranchLookupRevision] = useState(0);

  const effectiveShippingFee = Number(branch?.estimatedShippingFee || 0);
  const totals = getCheckoutTotals(items, effectiveShippingFee);
  const blockReason = getCheckoutBlockReason({
    items,
    branch,
    shipping,
    selectedPayment,
    submitStatus,
    branchLoading,
    cartLoading,
    profileLoading,
  });
  const canConfirm = !blockReason;

  useEffect(() => {
    if (authLoading || isAuthenticated) return;
    router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
  }, [authLoading, isAuthenticated, router]);

  const invalidateBranchLookup = useCallback((nextShipping, { loading = true } = {}) => {
    const shouldLoad = loading && canLookupBranch({ shipping: nextShipping, items, authLoading, cartLoading, isAuthenticated });
    setBranch(null);
    setBranchError(loading ? "" : "Không tìm được chi nhánh phù hợp.");
    setBranchLoading(shouldLoad);
    setBranchLookupRevision((current) => current + 1);
  }, [authLoading, cartLoading, isAuthenticated, items]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;

    getProfiles()
      .then((data) => {
        if (cancelled) return;
        const loadedProfiles = Array.isArray(data) ? data : [];
        const initialProfile = loadedProfiles.find((profile) => profile.isDefault) || loadedProfiles[0];
        setProfiles(loadedProfiles);
        setProfileError("");

        if (!loadedProfiles.length) {
          router.replace(`/profile?redirect=${encodeURIComponent("/checkout")}`);
          return;
        }

        if (initialProfile) {
          const initialAddress = String(initialProfile.address || "");
          const parsedAddress = parseSavedAddress(initialAddress);
          setSelectedProfileId(initialProfile.id);
          setUseCustomShipping(false);
          setShipping((current) => ({
            ...current,
            phone: initialProfile.phone || current.phone,
            ...parsedAddress,
            provinceId: "",
            districtId: "",
            wardCode: "",
            address: initialAddress || current.address,
          }));
        } else {
          setUseCustomShipping(true);
        }
      })
      .catch((error) => {
        if (!cancelled) setProfileError(error?.message || "Không thể tải địa chỉ đã lưu.");
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    const address = shipping.address.trim();
    if (!canLookupBranch({ shipping, items, authLoading, cartLoading, isAuthenticated })) return undefined;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setBranchLoading(true);
      setBranchError("");

      try {
        const branches = await customerApi.listBranches({
          ...buildBranchLookupQuery({
            items,
            address,
            latitude: null,
            longitude: null,
          }),
          provinceId: shipping.provinceId,
          provinceName: shipping.provinceName,
          districtId: shipping.districtId,
          wardCode: shipping.wardCode,
          districtName: shipping.districtName,
          wardName: shipping.wardName,
        });
        const nextBranch = Array.isArray(branches) ? branches[0] || null : null;

        if (!cancelled) {
          setBranch(mapPreviewBranch(nextBranch));
          if (!nextBranch) {
            setBranchError("Không tìm được chi nhánh phù hợp.");
          } else if (nextBranch.stockStatus !== "IN_STOCK") {
            setBranchError("Chi nhánh gần nhất đang thiếu một phần hàng. Đơn vẫn có thể tạo, service sẽ liên hệ xác nhận.");
          }
        }
      } catch {
        if (!cancelled) {
          setBranch(null);
          setBranchError("Không tìm được chi nhánh phù hợp.");
        }
      } finally {
        if (!cancelled) setBranchLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authLoading, cartLoading, isAuthenticated, items, shipping, branchLookupRevision]);

  function handleSelectProfile(profile) {
    const nextAddress = String(profile.address || "");
    const parsedAddress = parseSavedAddress(nextAddress);
    const nextShipping = {
      ...shipping,
      phone: String(profile.phone || ""),
      ...parsedAddress,
      provinceId: "",
      districtId: "",
      wardCode: "",
      address: nextAddress,
    };
    invalidateBranchLookup(nextShipping, { loading: nextAddress.trim().length >= 5 });
    setSelectedProfileId(profile.id);
    setUseCustomShipping(false);
    setShipping((current) => ({ ...current, ...nextShipping }));
  }

  function handleUseCustomShipping() {
    invalidateBranchLookup(shipping, { loading: shipping.address.trim().length >= 5 });
    setSelectedProfileId("");
    setUseCustomShipping(true);
  }

  function handleShippingChange(nextShipping, changedField) {
    if (["address", "addressLine", "provinceId", "wardCode", "hydrateProvinceId", "hydrateWardCode"].includes(changedField)) {
      invalidateBranchLookup(nextShipping, { loading: nextShipping.address.trim().length >= 5 });
    }
    setShipping(nextShipping);
    if (["phone", "address", "addressLine", "provinceId", "wardCode"].includes(changedField)) {
      setSelectedProfileId("");
      setUseCustomShipping(true);
    }
  }

  async function handleConfirm() {
    if (!canConfirm) return;

    const validation = checkoutSubmissionSchema.safeParse({
      shipping,
      paymentMethod: selectedPayment,
      branchId: branch?.id,
      items: items.map((item) => ({ productId: item.id, quantity: item.qty })),
    });
    if (!validation.success) {
      setSubmitError(validation.error.issues[0]?.message || "Dữ liệu thanh toán không hợp lệ.");
      setSubmitStatus("error");
      return;
    }

    setSubmitStatus("submitting");
    setSubmitError("");

    try {
      const order = await customerApi.createOnlineOrder({
        paymentMethod: selectedPayment,
        shipping: buildOrderShippingPayload(shipping),
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.qty,
        })),
      });

      if (!order?.id) {
        throw getContractMismatchError("Contract mismatch: `/client/orders` phải trả về order có `id`.");
      }

      if (selectedPayment === "ZALOPAY") {
        const payment = await customerApi.createZaloPayPayment({
          orderId: order.id,
          amount: order.totalAmount,
          description: "Thanh toán đơn hàng Roborock",
        });

        if (!payment?.orderUrl) {
          throw getContractMismatchError("Contract mismatch: ZaloPay phải trả về `data.orderUrl`.");
        }

        clearCart();
        window.location.assign(payment.orderUrl);
        return;
      }

      if (selectedPayment === "VNPAY") {
        const payment = await customerApi.createVnpayPayment({
          orderId: order.id,
          amount: order.totalAmount,
          description: "Thanh toán đơn hàng Roborock",
        });

        if (!payment?.paymentUrl) {
          throw getContractMismatchError("Contract mismatch: VNPAY phải trả về `data.paymentUrl`.");
        }

        clearCart();
        window.location.assign(payment.paymentUrl);
        return;
      }

      clearCart();
      router.push(`/payment-success?orderId=${order.id}`);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
      setSubmitStatus("error");
    }
  }

  if (authLoading || cartLoading) {
    return <AppRouteLoading variant="customer" fullscreen />;
  }

  if (!isAuthenticated) {
    return (
      <main className={styles.authRequiredState}>
        <h1>Đăng nhập để tiếp tục thanh toán</h1>
        <p>Giỏ hàng của bạn vẫn được lưu trên thiết bị này.</p>
      </main>
    );
  }

  return (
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
              onChange={handleShippingChange}
              profiles={profiles}
              selectedProfileId={selectedProfileId}
              profileLoading={profileLoading}
              profileError={profileError}
              useCustomShipping={useCustomShipping}
              onSelectProfile={handleSelectProfile}
              onUseCustomShipping={handleUseCustomShipping}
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
            isLoading={cartLoading}
            error={submitError}
            blockReason={!canConfirm && submitStatus !== "submitting" ? blockReason : ""}
          />
          <CheckoutBranchInfo
            branch={branch}
            loading={branchLoading}
            error={branchError}
          />
          <CheckoutWarrantyBanner />
        </aside>
      </div>
    </main>
  );
}
