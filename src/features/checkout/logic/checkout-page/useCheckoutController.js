import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/ui/AuthContext";
import { rememberPostLoginRedirect } from "@/features/auth/logic/domain/postLoginRedirect";
import { isCustomerUser } from "@/features/auth/logic/domain/roleAccess";
import {
  createCheckoutVnpayPayment,
  createCheckoutZaloPayPayment,
} from "@/features/payment/logic/api/paymentGateway";
import {
  readCheckoutPaymentAttempt,
  rememberCheckoutPaymentAttempt,
} from "@/features/payment/logic/domain/checkoutPaymentSession";
import { listBranches } from "@/features/locations/logic/api/locationsGateway";
import { useCart } from "@/features/cart/logic/hooks/useCart";
import { getProfiles } from "@/features/customer/profile/logic/api/profileApi";
import {
  buildBranchLookupQuery, buildOrderShippingPayload, canLookupBranch, getApiErrorMessage,
  getCheckoutBlockReason, getCheckoutTotals, getContractMismatchError, getInitialShipping,
  mapPreviewBranch, parseSavedAddress,
} from "./checkoutModel";
import { checkoutSubmissionSchema } from "./checkoutSchemas";

function getPaymentReturnState() {
  if (typeof window === "undefined") {
    return { checkout: null, message: "", outcome: "" };
  }

  const outcome =
    new URLSearchParams(window.location.search).get("payment") || "";
  if (!["cancelled", "failed"].includes(outcome)) {
    return { checkout: null, message: "", outcome: "" };
  }

  const stored = readCheckoutPaymentAttempt(window.sessionStorage);
  return {
    checkout: stored?.checkout || null,
    outcome,
    message:
      outcome === "cancelled"
        ? "Thanh toán đã bị hủy"
        : "Thanh toán không thành công. Bạn có thể kiểm tra và thử lại.",
  };
}

export default function useCheckoutController() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading, refreshUser, user } = useAuth();
  const { items, isLoading: cartLoading } = useCart();
  const submittingRef = useRef(false);
  const [paymentReturn] = useState(getPaymentReturnState);
  const restoredCheckout = paymentReturn.checkout;
  const [verifiedCustomerIdentity, setVerifiedCustomerIdentity] = useState("");
  const [selectedPayment, setSelectedPayment] = useState(
    restoredCheckout?.paymentMethod || "COD",
  );
  const [codDepositProvider, setCodDepositProvider] = useState(
    restoredCheckout?.codDepositProvider || "VNPAY",
  );
  const [shipping, setShipping] = useState(() => ({
    ...getInitialShipping(),
    ...(restoredCheckout?.shipping || {}),
  }));
  const [submitStatus, setSubmitStatus] = useState(
    paymentReturn.outcome ? "error" : "idle",
  );
  const [submitError, setSubmitError] = useState(paymentReturn.message);
  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [useCustomShipping, setUseCustomShipping] = useState(true);
  const [branch, setBranch] = useState(null);
  const [branchLoading, setBranchLoading] = useState(false);
  const [branchError, setBranchError] = useState("");
  const [branchLookupRevision, setBranchLookupRevision] = useState(0);

  const customerIdentity = String(user?.id || user?.email || "");
  const hasCustomerSession = isAuthenticated && isCustomerUser(user);
  const hasVerifiedCustomerSession = Boolean(
    hasCustomerSession
    && customerIdentity
    && verifiedCustomerIdentity === customerIdentity,
  );
  const checkoutAuthLoading = authLoading || (hasCustomerSession && !hasVerifiedCustomerSession);

  const totals = getCheckoutTotals(items, Number(branch?.estimatedShippingFee || 0));
  const blockReason = getCheckoutBlockReason({ items, branch, shipping, selectedPayment, submitStatus, branchLoading, cartLoading, profileLoading });
  const canConfirm = !blockReason;


  useEffect(() => {
    if (authLoading) return undefined;

    if (!hasCustomerSession) {
      rememberPostLoginRedirect("/checkout", window.sessionStorage);
      router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
      return undefined;
    }

    let cancelled = false;
    refreshUser().then((freshUser) => {
      if (cancelled) return;
      if (!isCustomerUser(freshUser)) {
        rememberPostLoginRedirect("/checkout", window.sessionStorage);
        router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
        return;
      }

      setVerifiedCustomerIdentity(String(freshUser.id || freshUser.email || ""));
    });

    return () => { cancelled = true; };
  }, [authLoading, customerIdentity, hasCustomerSession, refreshUser, router]);

  const invalidateBranchLookup = useCallback((nextShipping, { loading = true } = {}) => {
    const shouldLoad = loading && canLookupBranch({ shipping: nextShipping, items, authLoading: checkoutAuthLoading, cartLoading, isAuthenticated: hasVerifiedCustomerSession });
    setBranch(null);
    setBranchError(loading ? "" : "Không tìm được chi nhánh phù hợp.");
    setBranchLoading(shouldLoad);
    setBranchLookupRevision((current) => current + 1);
  }, [cartLoading, checkoutAuthLoading, hasVerifiedCustomerSession, items]);

  useEffect(() => {
    if (checkoutAuthLoading || !hasVerifiedCustomerSession) return undefined;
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
        if (restoredCheckout) {
          setUseCustomShipping(true);
          return;
        }
        if (!initialProfile) {
          setUseCustomShipping(true);
          return;
        }
        const initialAddress = String(initialProfile.address || "");
        setSelectedProfileId(initialProfile.id);
        setUseCustomShipping(false);
        setShipping((current) => ({
          ...current,
          phone: initialProfile.phone || current.phone,
          ...parseSavedAddress(initialAddress),
          provinceId: "",
          districtId: "",
          wardCode: "",
          address: initialAddress || current.address,
        }));
      })
      .catch((error) => { if (!cancelled) setProfileError(error?.message || "Không thể tải địa chỉ đã lưu."); })
      .finally(() => { if (!cancelled) setProfileLoading(false); });
    return () => { cancelled = true; };
  }, [checkoutAuthLoading, hasVerifiedCustomerSession, restoredCheckout, router]);

  useEffect(() => {
    const address = shipping.address.trim();
    if (!canLookupBranch({ shipping, items, authLoading: checkoutAuthLoading, cartLoading, isAuthenticated: hasVerifiedCustomerSession })) return undefined;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setBranchLoading(true);
      setBranchError("");
      try {
        const branches = await listBranches({
          ...buildBranchLookupQuery({ items, address, latitude: null, longitude: null }),
          provinceId: shipping.provinceId,
          provinceName: shipping.provinceName,
          districtId: shipping.districtId,
          wardCode: shipping.wardCode,
          districtName: shipping.districtName,
          wardName: shipping.wardName,
        });
        const nextBranch = Array.isArray(branches) ? branches[0] || null : null;
        if (cancelled) return;
        setBranch(mapPreviewBranch(nextBranch));
        if (!nextBranch) setBranchError("Không tìm được chi nhánh phù hợp.");
        else if (nextBranch.stockStatus !== "IN_STOCK") setBranchError("Chi nhánh gần nhất đang thiếu một phần hàng. Đơn vẫn có thể tạo, service sẽ liên hệ xác nhận.");
      } catch {
        if (!cancelled) {
          setBranch(null);
          setBranchError("Không tìm được chi nhánh phù hợp.");
        }
      } finally {
        if (!cancelled) setBranchLoading(false);
      }
    }, 300);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [branchLookupRevision, cartLoading, checkoutAuthLoading, hasVerifiedCustomerSession, items, shipping]);

  function handleSelectProfile(profile) {
    const address = String(profile.address || "");
    const nextShipping = { ...shipping, phone: String(profile.phone || ""), ...parseSavedAddress(address), provinceId: "", districtId: "", wardCode: "", address };
    invalidateBranchLookup(nextShipping, { loading: address.trim().length >= 5 });
    setSelectedProfileId(profile.id);
    setUseCustomShipping(false);
    setShipping(nextShipping);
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
    if (!canConfirm || submittingRef.current) return;
    const validation = checkoutSubmissionSchema.safeParse({
      shipping,
      paymentMethod: selectedPayment,
      codDepositProvider:
        selectedPayment === "COD" ? codDepositProvider : undefined,
      branchId: branch?.id,
      items: items.map((item) => ({
        productId: item.id,
        quantity: item.qty,
      })),
    });
    if (!validation.success) {
      setSubmitError(
        validation.error.issues[0]?.message
          || "Dữ liệu thanh toán không hợp lệ.",
      );
      setSubmitStatus("error");
      return;
    }

    submittingRef.current = true;
    setSubmitStatus("submitting");
    setSubmitError("");
    try {
      const checkout = {
        paymentMethod: selectedPayment,
        codDepositProvider:
          selectedPayment === "COD" ? codDepositProvider : undefined,
        shipping: buildOrderShippingPayload(shipping),
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.qty,
        })),
      };
      const provider =
        selectedPayment === "COD" ? codDepositProvider : selectedPayment;
      const request = {
        checkout,
        description:
          selectedPayment === "COD"
            ? "Đặt cọc đơn hàng COD Roborock"
            : "Thanh toán đơn hàng Roborock",
      };
      const payment = provider === "ZALOPAY"
        ? await createCheckoutZaloPayPayment(request)
        : await createCheckoutVnpayPayment(request);
      const redirectUrl = payment?.orderUrl || payment?.paymentUrl;
      if (!payment?.attemptId || !redirectUrl) {
        throw getContractMismatchError(
          "Cổng thanh toán phải trả về attemptId và URL thanh toán.",
        );
      }

      rememberCheckoutPaymentAttempt({
        attemptId: payment.attemptId,
        provider,
        checkout,
      });
      window.location.assign(redirectUrl);
    } catch (error) {
      submittingRef.current = false;
      setSubmitError(getApiErrorMessage(error));
      setSubmitStatus("error");
    }
  }
  return {
    authLoading: checkoutAuthLoading, blockReason, branch, branchError, branchLoading, canConfirm, cartLoading, codDepositProvider,
    handleConfirm, handleSelectProfile, handleShippingChange, handleUseCustomShipping, isAuthenticated: hasVerifiedCustomerSession,
    items, profileError, profileLoading, profiles, selectedPayment, selectedProfileId, setCodDepositProvider, setSelectedPayment,
    shipping, submitError, submitStatus, totals, useCustomShipping,
  };
}
