export const POS_PROMOTION_PRESETS = {
  POS10: { code: "POS10", label: "Giảm 10%", type: "percent", value: 10, description: "Áp dụng cho đơn tại quầy từ 2 sản phẩm." },
  MEMBER5: { code: "MEMBER5", label: "Ưu đãi khách thành viên", type: "percent", value: 5, description: "Giảm nhẹ cho khách đã có hồ sơ." },
  SAVE50: { code: "SAVE50", label: "Trừ 50.000đ", type: "fixed", value: 50000, description: "Dùng cho đơn từ 1.000.000đ." },
};

export const getProductSalePrice = (product) => Number(product?.pricePos || product?.priceOnline || product?.price || 0);

export function getProductBasePrice(product) {
  const prices = [product?.priceOnline, product?.originalPrice, product?.listPrice, product?.price, product?.pricePos].map(Number).filter(Boolean);
  return prices.length ? Math.max(...prices) : getProductSalePrice(product);
}

export const getPromotionLabel = (product) => product?.promotionName || product?.promotionLabel || product?.campaignName || "";
