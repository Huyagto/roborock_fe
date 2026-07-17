import { inventoryApi } from "@/features/workbench/api/inventoryApi";

export default function useWarehousePickActions({ can, setError, setInventory, setLoading, setMessage, setPickRequests, setPosOrders }) {
  async function completePickRequest(type, id) {
    if (!can("inventory.outbound.create")) return;
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await inventoryApi.completeWarehousePickRequest(type, id);
      if (type === "pos") setPosOrders((current) => current.map((item) => (Number(item.id) === Number(id) ? { ...item, ...updated, status: "COMPLETED" } : item)));
      const [nextPickRequests, nextInventory] = await Promise.all([
        inventoryApi.listWarehousePickRequests(),
        can("inventory.read") ? inventoryApi.listInventory() : Promise.resolve(null),
      ]);
      setPickRequests(nextPickRequests || []);
      if (nextInventory) setInventory(nextInventory || []);
      setMessage(type === "online" ? "Đã xuất hàng và bàn giao cho shipper mock." : "Đã hoàn tất lấy hàng và cập nhật tồn kho.");
    } catch (cause) {
      setError(cause?.code === "INSUFFICIENT_INVENTORY" || cause?.message === "Insufficient branch inventory"
        ? "Tồn kho tại chi nhánh không đủ để xuất số lượng được yêu cầu."
        : cause.message);
    } finally { setLoading(false); }
  }
  async function rejectPickRequest(type, id, reason) {
    if (!can("inventory.outbound.create")) return null;
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await inventoryApi.rejectWarehousePickRequest(type, id, { reason: reason.trim() });
      const nextPickRequests = await inventoryApi.listWarehousePickRequests();
      setPickRequests(nextPickRequests || []);
      setMessage(`Đã gửi lý do từ chối yêu cầu xuất ${type === "online" ? "đơn online" : "đơn POS"} #${id}.`);
      return updated;
    } catch (cause) {
      setError(cause.message);
      return null;
    } finally { setLoading(false); }
  }
  return { completePickRequest, rejectPickRequest };
}
