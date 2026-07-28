import { useCallback } from "react";
import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { posGateway } from "@/features/pos/logic/api/posGateway";
import { getCustomerLabel } from "@/shared/lib/commercePresentation";
import {
  posCartSchema,
  posSaleSchema,
} from "@/features/pos/logic/model/posSchemas";
import {
  buildPaidPosSalePayload,
  getPosPaymentConfirmationMessage,
} from "@/features/pos/logic/model/posModel";

export default function usePosCheckout({ branches, can, posCart, posCartSubtotal, posCartTotal, posSaleForm, selectedCustomer, setError, setInventory, setLastInvoiceOrderId, setLoading, setMessage, setPosCart, setPosOrders, setPosSaleForm, setTicketForm }) {
  const getPosBranchId = useCallback(() => {
    const branchId = Number(posSaleForm.branchId || branches[0]?.id);
    if (!branchId) throw new Error("Chưa có chi nhánh làm việc để gửi yêu cầu lấy hàng.");
    return branchId;
  }, [branches, posSaleForm.branchId]);

  const buildPosNote = useCallback(() => {
    const parts = [];
    if (posSaleForm.note.trim()) parts.push(posSaleForm.note.trim());
    if (selectedCustomer) parts.push(`Khách: ${getCustomerLabel(selectedCustomer)}`);
    return parts.join(" | ");
  }, [posSaleForm.note, selectedCustomer]);

  const decorateOrder = useCallback((order) => {
    return {
      ...order,
      customer: selectedCustomer || order.customer,
      paymentMethod: posSaleForm.paymentMethod,
      subtotalAmount: posCartSubtotal,
      totalAmount: Number(order.totalAmount || posCartTotal),
      amountReceived: posCartTotal,
      changeAmount: 0,
    };
  }, [posCartSubtotal, posCartTotal, posSaleForm.paymentMethod, selectedCustomer]);

  const submitPosSale = useCallback(async () => {
    if (!can("pos.sale.create")) return false;
    if (!posCart.length) { setError("Vui lòng chọn sản phẩm vào giỏ POS."); return false; }
    const cartValidation = posCartSchema.safeParse(posCart.map(({ productId, quantity, price }) => ({ productId, quantity, price })));
    if (!cartValidation.success) { setError(cartValidation.error.issues[0]?.message || "Giỏ POS không hợp lệ."); return false; }
    setLoading(true); setMessage(""); setError("");
    try {
      const validation = posSaleSchema.safeParse(buildPaidPosSalePayload({
        branchId: getPosBranchId(),
        customerId: selectedCustomer?.id ? Number(selectedCustomer.id) : undefined,
        paymentMethod: posSaleForm.paymentMethod,
        note: buildPosNote(),
        items: cartValidation.data,
      }));
      if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu đơn POS không hợp lệ."); return false; }
      const created = await posGateway.createPosSale(validation.data);
      setInventory(await inventoryGateway.listInventory() || []);
      const order = decorateOrder(created);
      setPosOrders((current) => [order, ...current]); setLastInvoiceOrderId(String(order.id)); setPosCart([]);
      setPosSaleForm((current) => ({ ...current, note: "" }));
      setTicketForm((current) => ({ ...current, customerId: selectedCustomer?.id ? String(selectedCustomer.id) : current.customerId, posOrderId: String(order.id) }));
      setMessage(getPosPaymentConfirmationMessage(posSaleForm.paymentMethod, posCartTotal));
      return true;
    } catch (cause) {
      setError(cause.message);
      return false;
    }
    finally { setLoading(false); }
  }, [buildPosNote, can, decorateOrder, getPosBranchId, posCart, posCartTotal, posSaleForm.paymentMethod, selectedCustomer, setError, setInventory, setLastInvoiceOrderId, setLoading, setMessage, setPosCart, setPosOrders, setPosSaleForm, setTicketForm]);

  return { getPosBranchId, submitPosSale };
}
