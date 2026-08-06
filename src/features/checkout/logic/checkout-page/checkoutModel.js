import { splitVietnameseAddress } from "@/features/customer/address/logic/model/addressParsing";
import { checkoutShippingSchema } from "./checkoutSchemas";

const VAT_RATE = 0.1;

export function getCheckoutTotals(items, shippingFee = 0) {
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

export function getInitialShipping() {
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

export function parseSavedAddress(address = "") {
  const parsed = splitVietnameseAddress(address);
  return {
    addressLine: parsed.street,
    wardName: parsed.wardName,
    districtName: parsed.districtName,
    provinceName: parsed.provinceName,
  };
}

export function getCheckoutBlockReason({ items, branch, shipping, selectedPayment, submitStatus, branchLoading, cartLoading, profileLoading }) {
  if (cartLoading) return "Hệ thống đang tải giỏ hàng.";
  if (profileLoading) return "Hệ thống đang tải địa chỉ giao hàng.";
  if (!items.length) return "Giỏ hàng đang trống.";
  const shippingValidation = checkoutShippingSchema.safeParse(shipping);
  if (!shippingValidation.success) return shippingValidation.error.issues[0]?.message || "Thông tin giao hàng không hợp lệ.";
  if (branchLoading) return "Hệ thống đang xác định chi nhánh gần nhất.";
  if (!branch?.id) return "Chưa thể xác định chi nhánh phù hợp cho đơn hàng này.";
  if (!selectedPayment) return "Vui lòng chọn phương thức thanh toán.";
  if (submitStatus === "submitting") return "Đang chuyển đến cổng thanh toán.";
  return "";
}

export function buildOrderShippingPayload(shipping) {
  const payload = {
    ...checkoutShippingSchema.parse(shipping),
    wardCode: String(shipping.wardCode),
  };

  ["provinceId", "districtId", "latitude", "longitude"].forEach((field) => {
    if (payload[field] === "" || payload[field] === null || payload[field] === undefined) delete payload[field];
  });

  return payload;
}

export function canLookupBranch({ shipping, items, authLoading, cartLoading, isAuthenticated }) {
  const address = String(shipping?.address || "").trim();

  return !authLoading
    && !cartLoading
    && isAuthenticated
    && Array.isArray(items)
    && items.length > 0
    && address.length >= 5
    && Boolean(shipping?.address);
}

export function getApiErrorMessage(error) {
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

export function getContractMismatchError(message) {
  const error = new Error(message);
  error.code = "FE_BE_CONTRACT_MISMATCH";
  return error;
}

export function getBranchAvailability(branch) {
  if (!branch?.stockStatus) return branch?.availability || branch?.status || "Đang hoạt động";
  if (branch.stockStatus === "IN_STOCK") return `Còn hàng (${branch.availableQuantity || 0})`;
  if (branch.stockStatus === "LOW_STOCK") return `Cần điều phối thêm hàng (${branch.availableQuantity || 0})`;
  return "Tạm thiếu hàng, service sẽ xác nhận lại";
}

export function mapPreviewBranch(branch) {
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

export function buildBranchLookupQuery({ items, address, latitude, longitude }) {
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

