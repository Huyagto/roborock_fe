import { useCallback } from "react";
import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { posGateway } from "@/features/pos/logic/api/posGateway";
import {
  posSaleItemSchema,
  posSaleSchema,
} from "@/features/pos/logic/model/posSchemas";

export default function usePosOrderActions({ can, getPosBranchId, setError, setInventory, setLoading, setMessage, setPosOrders }) {
  const requestWarehouseForPosProduct = useCallback(async (row) => {
    if (!can("pos.sale.create")) return;
    const product = row.product;
    const itemValidation = posSaleItemSchema.safeParse({ productId: product?.id, quantity: 1, price: product?.pricePos || product?.priceOnline || 0 });
    if (!itemValidation.success) { setError(itemValidation.error.issues[0]?.message || "Sản phẩm POS không hợp lệ."); return; }
    setLoading(true); setMessage(""); setError("");
    try {
      const validation = posSaleSchema.safeParse({ branchId: getPosBranchId(), paymentMethod: "CASH", markAsPaid: false, note: `Yêu cầu warehouse lấy hàng tại quầy: ${product.name}`, items: [itemValidation.data] });
      if (!validation.success) { setError(validation.error.issues[0]?.message || "Yêu cầu lấy hàng không hợp lệ."); return; }
      const created = await posGateway.createPosSale(validation.data);
      setPosOrders((current) => [created, ...current]); setMessage(`Đã gửi yêu cầu lấy hàng cho warehouse: ${product.name}.`);
    } catch (cause) { setError(cause.message); }
    finally { setLoading(false); }
  }, [can, getPosBranchId, setError, setLoading, setMessage, setPosOrders]);

  const cancelPosOrder = useCallback(async (id) => {
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await posGateway.cancelPosOrder(id, {});
      setInventory(await inventoryGateway.listInventory() || []);
      setPosOrders((current) => current.map((item) => Number(item.id) === Number(id) ? { ...item, ...updated } : item));
      setMessage(`Đã hủy đơn #${id}.`);
    } catch (cause) { setError(cause.message); }
    finally { setLoading(false); }
  }, [setError, setInventory, setLoading, setMessage, setPosOrders]);

  return { cancelPosOrder, requestWarehouseForPosProduct };
}
