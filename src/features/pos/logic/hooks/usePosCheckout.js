import { useCallback } from "react";
import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { posGateway } from "@/features/pos/logic/api/posGateway";
import { getCustomerLabel } from "@/shared/lib/commercePresentation";
import {
  posCartSchema,
  posSaleSchema,
} from "@/features/pos/logic/model/posSchemas";

export default function usePosCheckout({ branches, can, cashChange, cashReceived, cashShortage, posCart, posCartSubtotal, posCartTotal, posSaleForm, promoCode, promoDiscount, selectedCustomer, setCashReceived, setError, setInventory, setLastInvoiceOrderId, setLoading, setMessage, setPosCart, setPosOrders, setPosSaleForm, setPromoCode, setPromoInput, setTicketForm }) {
  const getPosBranchId = useCallback(() => {
    const branchId = Number(posSaleForm.branchId || branches[0]?.id);
    if (!branchId) throw new Error("Chưa có chi nhánh làm việc để gửi yêu cầu lấy hàng.");
    return branchId;
  }, [branches, posSaleForm.branchId]);

  const buildPosNote = useCallback((mode) => {
    const parts = [];
    if (posSaleForm.note.trim()) parts.push(posSaleForm.note.trim());
    if (selectedCustomer) parts.push(`Khách: ${getCustomerLabel(selectedCustomer)}`);
    if (promoCode) parts.push(`Mã giảm giá: ${promoCode}`);
    if (mode === "pending") parts.push("Đơn chờ thanh toán tại quầy");
    return parts.join(" | ");
  }, [posSaleForm.note, promoCode, selectedCustomer]);

  const decorateOrder = useCallback((order, mode) => ({ ...order, customer: selectedCustomer || order.customer, paymentMethod: posSaleForm.paymentMethod, promoCode: promoCode || order.promoCode, promoDiscount, subtotalAmount: posCartSubtotal, totalAmount: mode === "pending" ? posCartTotal : Number(order.totalAmount || posCartTotal), amountReceived: Number(cashReceived || 0), changeAmount: cashChange, status: mode === "pending" ? "PENDING_PAYMENT" : order.status }), [cashChange, cashReceived, posCartSubtotal, posCartTotal, posSaleForm.paymentMethod, promoCode, promoDiscount, selectedCustomer]);

  const submitPosSale = useCallback(async (mode = "paid") => {
    if (!can("pos.sale.create")) return;
    if (!posCart.length) { setError("Vui lòng chọn sản phẩm vào giỏ POS."); return; }
    const cartValidation = posCartSchema.safeParse(posCart.map(({ productId, quantity, price }) => ({ productId, quantity, price })));
    if (!cartValidation.success) { setError(cartValidation.error.issues[0]?.message || "Giỏ POS không hợp lệ."); return; }
    const effectiveMode = posSaleForm.paymentMethod === "CASH" ? "paid" : mode;
    if (posSaleForm.paymentMethod === "CASH" && effectiveMode === "paid" && cashShortage > 0) { setError("Số tiền khách đưa chưa đủ để xác nhận thanh toán."); return; }
    setLoading(true); setMessage(""); setError("");
    try {
      const validation = posSaleSchema.safeParse({ branchId: getPosBranchId(), customerId: selectedCustomer?.id ? Number(selectedCustomer.id) : undefined, paymentMethod: posSaleForm.paymentMethod, markAsPaid: effectiveMode !== "pending", note: buildPosNote(effectiveMode), items: cartValidation.data });
      if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu đơn POS không hợp lệ."); return; }
      const created = await posGateway.createPosSale(validation.data);
      if (effectiveMode !== "pending") setInventory(await inventoryGateway.listInventory() || []);
      const order = decorateOrder(created, effectiveMode);
      setPosOrders((current) => [order, ...current]); setLastInvoiceOrderId(String(order.id)); setPosCart([]); setCashReceived(""); setPromoCode(""); setPromoInput("");
      setPosSaleForm((current) => ({ ...current, note: "" }));
      setTicketForm((current) => ({ ...current, customerId: selectedCustomer?.id ? String(selectedCustomer.id) : current.customerId, posOrderId: String(order.id) }));
      setMessage(effectiveMode === "pending" ? "Đã lưu đơn chờ thanh toán để xử lý sau." : "Đã xác nhận thanh toán POS và tạo hóa đơn tại quầy.");
    } catch (cause) { setError(cause.message); }
    finally { setLoading(false); }
  }, [buildPosNote, can, cashShortage, decorateOrder, getPosBranchId, posCart, posSaleForm.paymentMethod, selectedCustomer, setCashReceived, setError, setInventory, setLastInvoiceOrderId, setLoading, setMessage, setPosCart, setPosOrders, setPosSaleForm, setPromoCode, setPromoInput, setTicketForm]);

  return { getPosBranchId, submitPosSale };
}
