"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import AppRouteLoading from "@/components/loading/AppRouteLoading";
import { useAuth } from "@/components/login/AuthContext";
import { customerApi } from "@/features/customer/api/customerApi";
import { useCart } from "@/features/customer/cart/hooks/useCart";
import { getProfiles } from "@/features/customer/profile/api/profileApi";

import CheckoutBranchInfo from "../components/CheckoutBranchInfo";
import CheckoutOrderSummary from "../components/CheckoutOrderSummary";
import CheckoutPaymentMethods from "../components/CheckoutPaymentMethods";
import CheckoutShippingInfo from "../components/CheckoutShippingInfo";
import CheckoutStepper from "../components/CheckoutStepper";
import CheckoutTrustBadges from "../components/CheckoutTrustBadges";
import CheckoutWarrantyBanner from "../components/CheckoutWarrantyBanner";
import styles from "./CheckoutPage.module.css";

const VAT_RATE = 0.1;

function getCheckoutTotals(items, shippingFee = 0) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0);
  const tax = Math.round(subtotal * VAT_RATE);
  const normalizedShippingFee = Number(shippingFee || 0);

  return {
    subtotal,
    tax,
    shippingFee: normalizedShippingFee,
    total: subtotal + tax + normalizedShippingFee,
  };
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
    addressLine: "",
    provinceId: "",
    provinceName: "",
    districtId: "",
    districtName: "",
    wardCode: "",
    wardName: "",
    address: String(user?.address || ""),
  };
}

function parseSavedAddress(address = "") {
  const parts = String(address).split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length < 4) return { addressLine: parts[0] || address, wardName: parts[1] || "", districtName: "", provinceName: parts.at(-1) || "" };
  return {
    addressLine: parts.slice(0, -3).join(", "),
    wardName: parts.at(-3),
    districtName: parts.at(-2),
    provinceName: parts.at(-1),
  };
}

function getCheckoutBlockReason({ items, branch, shipping, selectedPayment, submitStatus, branchLoading, cartLoading, profileLoading }) {
  const name = String(shipping.name || "").trim();
  const phone = String(shipping.phone || "").trim();
  const address = String(shipping.address || "").trim();
  const addressLine = String(shipping.addressLine || "").trim();

  if (cartLoading) return "Hệ thống đang tải giỏ hàng.";
  if (profileLoading) return "Hệ thống đang tải địa chỉ giao hàng.";
  if (!items.length) return "Giỏ hàng đang trống.";
  if (name.length < 2) return "Tên người nhận cần ít nhất 2 ký tự.";
  if (!/^\d{10}$/.test(phone)) return "Số điện thoại phải gồm đúng 10 chữ số.";
  if (!addressLine) return "Vui lòng nhập số nhà, tên đường.";
  if (!shipping.provinceId || !shipping.districtId || !shipping.wardCode) return "Vui lòng chọn đầy đủ tỉnh/thành, quận/huyện và phường/xã.";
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

function getContractMismatchError(message) {
  const error = new Error(message);
  error.code = "FE_BE_CONTRACT_MISMATCH";
  return error;
}

function getBranchAvailability(branch) {
  if (!branch?.stockStatus) return branch?.availability || branch?.status || "Đang hoạt động";
  if (branch.stockStatus === "IN_STOCK") return `Còn hàng (${branch.availableQuantity || 0})`;
  if (branch.stockStatus === "LOW_STOCK") return `Cần điều phối thêm hàng (${branch.availableQuantity || 0})`;
  return "Tạm thiếu hàng, service sẽ xác nhận lại";
}

function mapPreviewBranch(branch) {
  if (!branch) return null;

  return {
    id: branch.id,
    name: branch.name || branch.code || "Chi nhánh",
    address: branch.address || branch.fullAddress || "-",
    availability: getBranchAvailability(branch),
    distance: branch.distance || null,
    estimatedShippingFee: Number(branch.estimatedShippingFee || 0),
  };
}

function buildBranchLookupQuery({ items, address, latitude, longitude }) {
  const query = {
    items: JSON.stringify(
      items.map((item) => ({
        productId: item.id,
        quantity: item.qty || 1,
      })),
    ),
    address,
  };

  if (latitude != null && longitude != null) {
    query.latitude = String(latitude);
    query.longitude = String(longitude);
  }

  return query;
}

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
  const [ghnShippingFee, setGhnShippingFee] = useState(0);
  const [branchLookupRevision, setBranchLookupRevision] = useState(0);

  const effectiveShippingFee = ghnShippingFee > 0 ? ghnShippingFee : branch?.estimatedShippingFee;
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
          invalidateBranchLookup({ loading: initialAddress.trim().length >= 5 });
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
    if (authLoading || cartLoading || !isAuthenticated || !items.length || address.length < 5 || !shipping.districtId || !shipping.wardCode) return undefined;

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
  }, [authLoading, cartLoading, isAuthenticated, items, shipping.address, shipping.districtId, shipping.wardCode, shipping.districtName, shipping.wardName, branchLookupRevision]);

  useEffect(() => {
    if (authLoading || cartLoading || !isAuthenticated || !items.length || !shipping.districtId || !shipping.wardCode) return undefined;

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const nextFee = await customerApi.getGhnShippingFee({
          districtId: shipping.districtId,
          wardCode: shipping.wardCode,
          insuranceValue: items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0), 0),
          items: JSON.stringify(
            items.map((item) => ({
              productId: item.id,
              quantity: item.qty || 1,
            })),
          ),
        });

        if (!cancelled) {
          setGhnShippingFee(nextFee);
        }
      } catch {
        if (!cancelled) {
          setGhnShippingFee(0);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [authLoading, cartLoading, isAuthenticated, items, shipping.districtId, shipping.wardCode]);

  function invalidateBranchLookup({ loading = true } = {}) {
    setBranch(null);
    setGhnShippingFee(0);
    setBranchError(loading ? "" : "Không tìm được chi nhánh phù hợp.");
    setBranchLoading(loading);
    setBranchLookupRevision((current) => current + 1);
  }

  function handleSelectProfile(profile) {
    const nextAddress = String(profile.address || "");
    const parsedAddress = parseSavedAddress(nextAddress);
    invalidateBranchLookup({ loading: nextAddress.trim().length >= 5 });
    setSelectedProfileId(profile.id);
    setUseCustomShipping(false);
    setShipping((current) => ({
      ...current,
      phone: String(profile.phone || ""),
      ...parsedAddress,
      provinceId: "",
      districtId: "",
      wardCode: "",
      address: nextAddress,
    }));
  }

  function handleUseCustomShipping() {
    invalidateBranchLookup({ loading: shipping.address.trim().length >= 5 });
    setSelectedProfileId("");
    setUseCustomShipping(true);
  }

  function handleShippingChange(nextShipping, changedField) {
    if (["address", "addressLine", "provinceId", "districtId", "wardCode", "hydrateProvinceId", "hydrateDistrictId", "hydrateWardCode"].includes(changedField)) {
      invalidateBranchLookup({ loading: nextShipping.address.trim().length >= 5 });
    }
    setShipping(nextShipping);
    if (["phone", "address", "addressLine", "provinceId", "districtId", "wardCode"].includes(changedField)) {
      setSelectedProfileId("");
      setUseCustomShipping(true);
    }
  }

  async function handleConfirm() {
    if (!canConfirm) return;

    setSubmitStatus("submitting");
    setSubmitError("");

    try {
      if (selectedPayment === "ZALOPAY") {
        const payment = await customerApi.createZaloPayPayment({
          orderId: `checkout-temp-${Date.now()}`,
          amount: totals.total,
          description: "Thanh toán đơn hàng Roborock",
        });

        if (!payment?.orderUrl) {
          throw getContractMismatchError("Contract mismatch: ZaloPay phải trả về `data.orderUrl`.");
        }

        window.location.href = payment.orderUrl;
        return;
      }

      if (selectedPayment === "VNPAY") {
        const payment = await customerApi.createVnpayPayment({
          orderId: `checkout_${Date.now()}`,
          amount: totals.total,
          description: "Thanh toán đơn hàng Roborock",
        });

        if (!payment?.paymentUrl) {
          throw getContractMismatchError("Contract mismatch: VNPAY phải trả về `data.paymentUrl`.");
        }

        window.location.href = payment.paymentUrl;
        return;
      }

      const order = await customerApi.createOnlineOrder({
        paymentMethod: "COD",
        shipping: {
          ...shipping,
          districtId: Number(shipping.districtId),
          wardCode: String(shipping.wardCode),
        },
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.qty,
        })),
      });

      if (!order?.id) {
        throw getContractMismatchError("Contract mismatch: `/client/orders` phải trả về order có `id`.");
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
