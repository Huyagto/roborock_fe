"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import CustomerFooter from "@/features/customer/layout/CustomerFooter";
import CustomerNavbar from "@/features/customer/layout/CustomerNavbar";
import { getProfiles } from "@/features/customer/profile/api/profileApi";

import CheckoutBranchInfo from "../components/CheckoutBranchInfo";
import CheckoutOrderSummary from "../components/CheckoutOrderSummary";
import CheckoutPaymentMethods from "../components/CheckoutPaymentMethods";
import CheckoutShippingInfo from "../components/CheckoutShippingInfo";
import CheckoutStepper from "../components/CheckoutStepper";
import CheckoutTrustBadges from "../components/CheckoutTrustBadges";
import CheckoutWarrantyBanner from "../components/CheckoutWarrantyBanner";
import styles from "./CheckoutPage.module.css";

function getCheckoutTotals(items) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  return { subtotal };
}

function getInitialShipping() {
  let user = {};

  if (typeof window !== "undefined") {
    try {
      user = JSON.parse(window.localStorage.getItem("auth_user") || "{}");
    } catch {
      user = {};
    }
  }

  return {
    name: String(user?.fullName || user?.name || ""),
    phone: String(user?.phone || ""),
    email: String(user?.email || ""),
    address: String(user?.address || ""),
  };
}

function getCheckoutBlockReason({ items, branch, shipping, selectedPayment, submitStatus, branchLoading }) {
  const name = String(shipping.name || "").trim();
  const phone = String(shipping.phone || "").trim();
  const address = String(shipping.address || "").trim();

  if (!items.length) return "Giỏ hàng đang trống.";
  if (name.length < 2) return "Tên người nhận cần ít nhất 2 ký tự.";
  if (!/^\d{10}$/.test(phone)) return "Số điện thoại phải gồm đúng 10 chữ số.";
  if (address.length < 5) return "Địa chỉ giao hàng cần ít nhất 5 ký tự.";
  if (branchLoading) return "Hệ thống đang xác định chi nhánh gần nhất.";
  if (!branch?.id) return "Chưa thể xác định chi nhánh phù hợp cho đơn hàng này.";
  if (!selectedPayment) return "Vui lòng chọn phương thức thanh toán.";
  if (submitStatus === "submitting") return "Đơn hàng đang được tạo.";
  return "";
}

function getApiErrorMessage(error) {
  if (Array.isArray(error?.details) && error.details.length) {
    return error.details
      .map((issue) => {
        const path = Array.isArray(issue.path) ? issue.path.join(".") : "";
        return path ? `${path}: ${issue.message}` : issue.message;
      })
      .join("; ");
  }

  return error?.message || "Không thể tạo đơn hàng. Vui lòng thử lại.";
}

function getBranchAvailability(branch) {
  if (!branch?.stockStatus) return branch?.availability || branch?.status || "Đang hoạt động";
  if (branch.stockStatus === "IN_STOCK") return `Còn hàng (${branch.availableQuantity || 0})`;
  if (branch.stockStatus === "LOW_STOCK") return `Thiếu hàng (${branch.availableQuantity || 0})`;
  return "Hết hàng";
}

function mapPreviewBranch(branch) {
  if (!branch) return null;

  return {
    id: branch.id,
    name: branch.name || branch.code || "Chi nhánh",
    address: branch.address || branch.fullAddress || "-",
    availability: getBranchAvailability(branch),
    distance: branch.distance || null,
  };
}

export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { items, clearCart } = useCart();
  const [selectedPayment, setSelectedPayment] = useState("COD");
  const [shipping, setShipping] = useState(getInitialShipping);
  const [submitStatus, setSubmitStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");
  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [useCustomShipping, setUseCustomShipping] = useState(true);
  const [customerLocation, setCustomerLocation] = useState(null);
  const [branch, setBranch] = useState(null);
  const [branchLoading, setBranchLoading] = useState(false);
  const [branchError, setBranchError] = useState("");

  const totals = getCheckoutTotals(items);
  const locationQuery = useMemo(() => {
    if (!customerLocation) return null;
    if (!Number.isFinite(customerLocation.latitude) || !Number.isFinite(customerLocation.longitude)) return null;

    return {
      latitude: String(customerLocation.latitude),
      longitude: String(customerLocation.longitude),
    };
  }, [customerLocation]);
  const blockReason = getCheckoutBlockReason({
    items,
    branch,
    shipping,
    selectedPayment,
    submitStatus,
    branchLoading,
  });
  const canConfirm = !blockReason;

  useEffect(() => {
    if (authLoading || isAuthenticated) return;
    router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.navigator?.geolocation) return;

    const onSuccess = ({ coords }) => {
      setCustomerLocation({
        latitude: Number(coords.latitude),
        longitude: Number(coords.longitude),
      });
    };

    const onError = () => {
      setCustomerLocation(null);
    };

    window.navigator.geolocation.getCurrentPosition(onSuccess, onError, {
      enableHighAccuracy: false,
      timeout: 8000,
      maximumAge: 300000,
    });
  }, []);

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
          setSelectedProfileId(initialProfile.id);
          setUseCustomShipping(false);
          setShipping((current) => ({
            ...current,
            phone: initialProfile.phone || current.phone,
            address: initialProfile.address || current.address,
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
    if (authLoading || !isAuthenticated || !items.length) {
      setBranch(null);
      setBranchLoading(false);
      setBranchError("");
      return undefined;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setBranchLoading(true);
      setBranchError("");

      try {
        const branches = await customerApi.listBranches({
          items: JSON.stringify(
            items.map((item) => ({
              productId: item.id,
              quantity: item.qty || 1,
            }))
          ),
          address: shipping.address || "",
          ...locationQuery,
        });
        const nextBranch = Array.isArray(branches)
          ? branches.find((item) => item.stockStatus === "IN_STOCK") || null
          : null;

        if (!cancelled) {
          setBranch(mapPreviewBranch(nextBranch));
          if (!nextBranch) {
            setBranchError("Hiện chưa có chi nhánh phù hợp để xử lý đơn hàng này.");
          }
        }
      } catch (error) {
        if (!cancelled) {
          setBranch(null);
          setBranchError(error?.message || "Không thể xác định chi nhánh gần nhất.");
        }
      } finally {
        if (!cancelled) setBranchLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authLoading, isAuthenticated, items, shipping.address, locationQuery]);

  function handleSelectProfile(profile) {
    setSelectedProfileId(profile.id);
    setUseCustomShipping(false);
    setShipping((current) => ({
      ...current,
      phone: String(profile.phone || ""),
      address: String(profile.address || ""),
    }));
  }

  function handleUseCustomShipping() {
    setSelectedProfileId("");
    setUseCustomShipping(true);
  }

  function handleShippingChange(nextShipping, changedField) {
    setShipping(nextShipping);
    if (changedField === "phone" || changedField === "address") {
      setSelectedProfileId("");
      setUseCustomShipping(true);
    }
  }

  async function handleConfirm() {
    if (!canConfirm) return;

    setSubmitStatus("submitting");
    setSubmitError("");

    try {
      const order = await customerApi.createOnlineOrder({
        paymentMethod: selectedPayment,
        shipping: {
          ...shipping,
          ...(locationQuery || {}),
        },
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.qty,
        })),
      });

      clearCart();
      router.push(`/payment-success?orderId=${order.id}`);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
      setSubmitStatus("error");
    }
  }

  if (authLoading || !isAuthenticated) {
    return (
      <>
        <CustomerNavbar />
        <main className={styles.authRequiredState}>
          <h1>Đăng nhập để tiếp tục thanh toán</h1>
          <p>Giỏ hàng của bạn vẫn được lưu trên thiết bị này.</p>
        </main>
        <CustomerFooter />
      </>
    );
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
                onChange={handleShippingChange}
                profiles={profiles}
                selectedProfileId={selectedProfileId}
                profileLoading={profileLoading}
                profileError={profileError}
                useCustomShipping={useCustomShipping}
                onSelectProfile={handleSelectProfile}
                onUseCustomShipping={handleUseCustomShipping}
              />
              <CheckoutBranchInfo
                branch={branch}
                loading={branchLoading}
                error={branchError}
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
              blockReason={!canConfirm && submitStatus !== "submitting" ? blockReason : ""}
            />
            <CheckoutWarrantyBanner />
          </aside>
        </div>
      </main>

      <CustomerFooter />
    </>
  );
}
