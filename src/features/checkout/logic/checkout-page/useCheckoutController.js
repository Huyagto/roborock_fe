import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/features/auth/ui/AuthContext";
import { createVnpayPayment, createZaloPayPayment } from "@/features/payment/logic/api/paymentGateway";
import { createOnlineOrder } from "@/features/orders/logic/api/ordersGateway";
import { listBranches } from "@/features/locations/logic/api/locationsGateway";
import { useCart } from "@/features/cart/logic/hooks/useCart";
import { getProfiles } from "@/features/customer/profile/logic/api/profileApi";
import {
  buildBranchLookupQuery, buildOrderShippingPayload, canLookupBranch, getApiErrorMessage,
  getCheckoutBlockReason, getCheckoutTotals, getContractMismatchError, getInitialShipping,
  mapPreviewBranch, parseSavedAddress,
} from "./checkoutModel";
import { checkoutSubmissionSchema } from "./checkoutSchemas";

export default function useCheckoutController() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { items, isLoading: cartLoading, clearCart } = useCart();
  const [selectedPayment, setSelectedPayment] = useState("COD");
  const [codDepositProvider, setCodDepositProvider] = useState("VNPAY");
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

  const totals = getCheckoutTotals(items, Number(branch?.estimatedShippingFee || 0));
  const blockReason = getCheckoutBlockReason({ items, branch, shipping, selectedPayment, submitStatus, branchLoading, cartLoading, profileLoading });
  const canConfirm = !blockReason;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
  }, [authLoading, isAuthenticated, router]);

  const invalidateBranchLookup = useCallback((nextShipping, { loading = true } = {}) => {
    const shouldLoad = loading && canLookupBranch({ shipping: nextShipping, items, authLoading, cartLoading, isAuthenticated });
    setBranch(null);
    setBranchError(loading ? "" : "Không tìm được chi nhánh phù hợp.");
    setBranchLoading(shouldLoad);
    setBranchLookupRevision((current) => current + 1);
  }, [authLoading, cartLoading, isAuthenticated, items]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return undefined;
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
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    const address = shipping.address.trim();
    if (!canLookupBranch({ shipping, items, authLoading, cartLoading, isAuthenticated })) return undefined;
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
  }, [authLoading, branchLookupRevision, cartLoading, isAuthenticated, items, shipping]);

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
    if (!canConfirm) return;
    const validation = checkoutSubmissionSchema.safeParse({ shipping, paymentMethod: selectedPayment, codDepositProvider: selectedPayment === "COD" ? codDepositProvider : undefined, branchId: branch?.id, items: items.map((item) => ({ productId: item.id, quantity: item.qty })) });
    if (!validation.success) {
      setSubmitError(validation.error.issues[0]?.message || "Dữ liệu thanh toán không hợp lệ.");
      setSubmitStatus("error");
      return;
    }
    setSubmitStatus("submitting");
    setSubmitError("");
    try {
      const order = await createOnlineOrder({ paymentMethod: selectedPayment, codDepositProvider: selectedPayment === "COD" ? codDepositProvider : undefined, shipping: buildOrderShippingPayload(shipping), items: items.map((item) => ({ productId: item.id, quantity: item.qty })) });
      if (!order?.id) throw getContractMismatchError("Contract mismatch: `/client/orders` phải trả về order có `id`.");
      if (selectedPayment === "COD") {
        const depositRequest = { orderId: order.id, amount: order.depositAmount, purpose: "COD_DEPOSIT", description: `Đặt cọc đơn COD #${order.id}` };
        const payment = codDepositProvider === "ZALOPAY"
          ? await createZaloPayPayment(depositRequest)
          : await createVnpayPayment(depositRequest);
        const redirectUrl = payment?.orderUrl || payment?.paymentUrl;
        if (!redirectUrl) throw getContractMismatchError("Cổng thanh toán phải trả về URL thanh toán tiền cọc.");
        clearCart();
        window.location.assign(redirectUrl);
        return;
      }
      if (selectedPayment === "ZALOPAY") {
        const payment = await createZaloPayPayment({ orderId: order.id, amount: order.totalAmount, description: "Thanh toán đơn hàng Roborock" });
        if (!payment?.orderUrl) throw getContractMismatchError("Contract mismatch: ZaloPay phải trả về `data.orderUrl`.");
        clearCart();
        window.location.assign(payment.orderUrl);
        return;
      }
      if (selectedPayment === "VNPAY") {
        const payment = await createVnpayPayment({ orderId: order.id, amount: order.totalAmount, description: "Thanh toán đơn hàng Roborock" });
        if (!payment?.paymentUrl) throw getContractMismatchError("Contract mismatch: VNPAY phải trả về `data.paymentUrl`.");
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

  return {
    authLoading, blockReason, branch, branchError, branchLoading, canConfirm, cartLoading, codDepositProvider,
    handleConfirm, handleSelectProfile, handleShippingChange, handleUseCustomShipping, isAuthenticated,
    items, profileError, profileLoading, profiles, selectedPayment, selectedProfileId, setCodDepositProvider, setSelectedPayment,
    shipping, submitError, submitStatus, totals, useCustomShipping,
  };
}
