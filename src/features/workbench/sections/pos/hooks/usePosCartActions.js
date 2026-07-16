import { useCallback } from "react";
import { POS_PROMOTION_PRESETS, getProductBasePrice, getProductSalePrice, getPromotionLabel } from "@/features/workbench/domain/workbenchPublicApi";
import { posCashSchema, posQuantitySchema } from "@/features/workbench/validation/workbenchFormSchemas";

export default function usePosCartActions({ posInventoryRows, promoInput, setCashReceived, setError, setMessage, setPosCart, setPromoCode }) {
  const updateCashReceived = useCallback((value) => {
    const normalized = String(value || "").replace(/\D/g, "");
    if (!normalized) { setCashReceived(""); return; }
    const validation = posCashSchema.safeParse(normalized);
    if (validation.success) setCashReceived(String(validation.data));
  }, [setCashReceived]);

  const addProductToCart = useCallback((productRow) => {
    const product = productRow?.product || productRow;
    const maxQuantity = Number(productRow?.sellableQuantity ?? product?.sellableQuantity ?? 0);
    setPosCart((current) => {
      const existed = current.find((item) => item.productId === product.id);
      if (existed) return current.map((item) => item.productId === product.id ? { ...item, quantity: maxQuantity ? Math.min(item.quantity + 1, maxQuantity) : item.quantity + 1 } : item);
      return [...current, { productId: product.id, name: product.name, sku: product.sku, imageSrc: product.thumbnail || product.imageUrl || product.primaryImageUrl || product.images?.[0]?.url || "", price: getProductSalePrice(product), basePrice: getProductBasePrice(product), promotionLabel: getPromotionLabel(product), sellableQuantity: maxQuantity, quantity: 1 }];
    });
  }, [setPosCart]);

  const updateCartQuantity = useCallback((productId, quantity) => {
    const validation = posQuantitySchema.safeParse(quantity);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Số lượng không hợp lệ."); return; }
    const stockLimit = posInventoryRows.find((item) => Number(item.product?.id || item.id) === Number(productId))?.sellableQuantity || 0;
    setPosCart((current) => current.map((item) => item.productId === productId ? { ...item, quantity: Math.min(validation.data, stockLimit || validation.data) } : item).filter((item) => item.quantity > 0));
  }, [posInventoryRows, setError, setPosCart]);

  const applyPromoCode = useCallback(() => {
    const nextCode = promoInput.trim().toUpperCase();
    if (!nextCode) { setPromoCode(""); setMessage("Đã gỡ mã giảm giá."); return; }
    if (!POS_PROMOTION_PRESETS[nextCode]) { setError("Mã giảm giá không hợp lệ cho POS."); return; }
    setPromoCode(nextCode); setMessage(`Đã áp dụng ${POS_PROMOTION_PRESETS[nextCode].label}.`); setError("");
  }, [promoInput, setError, setMessage, setPromoCode]);

  return { addProductToCart, applyPromoCode, updateCartQuantity, updateCashReceived };
}
