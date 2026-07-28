export const getProductSalePrice = (product) => Number(product?.pricePos || product?.priceOnline || product?.price || 0);

export function getProductBasePrice(product) {
  const prices = [product?.priceOnline, product?.originalPrice, product?.listPrice, product?.price, product?.pricePos].map(Number).filter(Boolean);
  return prices.length ? Math.max(...prices) : getProductSalePrice(product);
}

export const getPromotionLabel = (product) => product?.promotionName || product?.promotionLabel || product?.campaignName || "";

export function getPosPaymentConfirmationMessage(paymentMethod, totalAmount) {
  if (paymentMethod === "CASH") {
    return `Đã nhận ${Number(totalAmount || 0).toLocaleString("vi-VN")} đ tiền mặt. Đơn hàng đã hoàn tất.`;
  }
  return "Đã xác nhận thanh toán và hoàn tất đơn hàng tại quầy.";
}

export function buildPaidPosSalePayload({
  branchId,
  customerId,
  paymentMethod,
  note,
  items,
}) {
  return {
    branchId,
    customerId,
    paymentMethod,
    markAsPaid: true,
    note,
    items,
  };
}
