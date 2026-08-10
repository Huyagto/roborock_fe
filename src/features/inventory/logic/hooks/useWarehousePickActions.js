import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";

export default function useWarehousePickActions({ can, setError, setInventory, setLoading, setMessage, setPickRequests, setPosOrders }) {
  async function completePickRequest(type, id, evidenceFile, items) {
    if (!can("inventory.outbound.create")) return null;
    if (!evidenceFile) {
      setError("Vui lòng tải ảnh minh chứng xuất kho trước khi xác nhận.");
      return null;
    }
    setLoading(true); setMessage(""); setError("");
    try {
      const uploaded = await inventoryGateway.uploadInventoryEvidenceImage(evidenceFile);
      const updated = await inventoryGateway.completeWarehousePickRequest(type, id, {
        evidenceUrl: uploaded.url,
        items,
      });
      if (type === "pos") setPosOrders((current) => current.map((item) => (Number(item.id) === Number(id) ? { ...item, ...updated, status: "COMPLETED" } : item)));
      const [nextPickRequests, nextInventory] = await Promise.all([
        inventoryGateway.listWarehousePickRequests(),
        can("inventory.read") ? inventoryGateway.listInventory() : Promise.resolve(null),
      ]);
      setPickRequests(nextPickRequests || []);
      if (nextInventory) setInventory(nextInventory || []);
      setMessage(type === "online" ? "Đã xuất hàng và bàn giao cho shipper mock." : "Đã hoàn tất lấy hàng và cập nhật tồn kho.");
      return updated;
    } catch (cause) {
      setError(cause?.code === "INSUFFICIENT_INVENTORY" || cause?.message === "Insufficient branch inventory"
        ? "Tồn kho tại chi nhánh không đủ để xuất số lượng được yêu cầu."
        : cause.message);
      return null;
    } finally { setLoading(false); }
  }
  async function rejectPickRequest(type, id, reason) {
    if (!can("inventory.outbound.create")) return null;
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await inventoryGateway.rejectWarehousePickRequest(type, id, { reason: reason.trim() });
      const nextPickRequests = await inventoryGateway.listWarehousePickRequests();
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
