import { transfersGateway } from "@/features/transfers/logic/api/transfersGateway";
import { dateTime } from "@/shared/lib/operationalPresentation";
import { normalizeVietnameseText } from "@/shared/lib/textNormalization";
import { getTransferStatusLabel } from "@/shared/lib/operationalStatusLabels";
import { warehouseTransferSchema } from "@/features/transfers/logic/validation/transferSchemas";

export default function useTransferActions({
  can, canCreateOutbound, canUseSupervisorViews, setError, setLoading, setMessage,
  setTransfers, transferForm, transferSourceProductOptionMap,
}) {
  async function submitTransfer() {
    if (!canCreateOutbound && !canUseSupervisorViews) return;
    if (!transferForm.fromWarehouseId || !transferForm.toWarehouseId) return setError("Vui lòng chọn kho đi và kho đến.");
    if (String(transferForm.fromWarehouseId) === String(transferForm.toWarehouseId)) return setError("Kho đi và kho đến phải khác nhau.");
    setLoading(true); setMessage(""); setError("");
    try {
      const items = (transferForm.items || []).length > 1
        ? transferForm.items.filter((item) => item.productId && Number(item.quantity) > 0).map((item) => ({ productId: Number(item.productId), quantity: Number(item.quantity) }))
        : [{ productId: Number(transferForm.productId || transferForm.items?.[0]?.productId), quantity: Number(transferForm.quantity || transferForm.items?.[0]?.quantity || 1) }];
      const validation = warehouseTransferSchema.safeParse({ ...transferForm, items });
      if (!validation.success) return setError(validation.error.issues[0]?.message || "Dữ liệu chuyển kho không hợp lệ.");
      if (!items.length) return setError("Vui lòng chọn ít nhất một sản phẩm để điều phối.");
      const invalid = items.find((item) => {
        const option = transferSourceProductOptionMap.get(String(item.productId));
        return !option || Number(item.quantity) > Number(option.availableQuantity || 0);
      });
      if (invalid) {
        const option = transferSourceProductOptionMap.get(String(invalid.productId));
        return setError(`Số lượng yêu cầu vượt tồn khả dụng của ${option?.product?.name || "sản phẩm đã chọn"}.`);
      }
      const created = await transfersGateway.create({ fromWarehouseId: Number(transferForm.fromWarehouseId), toWarehouseId: Number(transferForm.toWarehouseId), note: transferForm.note, items });
      setTransfers((current) => [created, ...current]);
      setMessage("Đã tạo yêu cầu chuyển kho.");
    } catch (cause) { setError(cause.message); } finally { setLoading(false); }
  }

  async function updateTransferStatus(
    id,
    status,
    items,
    note = "",
    extra = {},
    evidenceFile = null,
  ) {
    if (!can("workflow.approve") && !can("transfer.update")) return undefined;
    const physical = [
      "IN_TRANSIT",
      "PARTIALLY_DISPATCHED",
      "DISPATCHED",
      "PARTIALLY_RECEIVED",
      "DISCREPANCY_REPORTED",
      "COMPLETED",
    ].includes(status);
    const requiresEvidence = physical && status !== "IN_TRANSIT";
    if (requiresEvidence && !evidenceFile) {
      const message = "Vui lòng tải ảnh minh chứng giao nhận trước khi xác nhận.";
      setError(message);
      return { error: message };
    }
    setLoading(true); setMessage(""); setError("");
    try {
      const uploaded = evidenceFile
        ? await transfersGateway.uploadInventoryEvidenceImage(evidenceFile)
        : null;
      const updated = await transfersGateway.updateStatus(id, {
        status,
        items,
        note: note || undefined,
        idempotencyKey: physical ? crypto.randomUUID() : undefined,
        evidenceUrl: uploaded?.url,
        ...extra,
      });
      setTransfers((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage("Đã cập nhật transfer.");
      return updated;
    } catch (cause) { setError(cause.message); return { error: cause.message }; } finally { setLoading(false); }
  }

  async function assignTransferReceiverAction(id, warehouseStaffId) {
    setLoading(true); setMessage(""); setError("");
    try {
      const updated = await transfersGateway.assignReceiver(id, { warehouseStaffId: Number(warehouseStaffId) });
      if (!updated?.id) throw new Error("API không trả về transfer sau khi phân công.");
      setTransfers((current) => (current || []).filter(Boolean).map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage("Đã phân công nhân viên kho nhận hàng.");
      return updated;
    } catch (cause) { setError(cause.message); return { error: cause.message }; } finally { setLoading(false); }
  }

  function exportTransferSlip(transfer) {
    if (!transfer || typeof window === "undefined") return;
    const lines = [
      `Phiếu xuất chuyển kho #${transfer.id}`,
      `Kho đi: ${transfer.fromWarehouse?.branch?.name || "-"} / ${transfer.fromWarehouse?.name || "-"}`,
      `Kho đến: ${transfer.toWarehouse?.branch?.name || "-"} / ${transfer.toWarehouse?.name || "-"}`,
      `Trạng thái: ${getTransferStatusLabel(transfer.status)}`,
      `Ngày tạo: ${dateTime(transfer.createdAt)}`,
      `Ghi chú: ${normalizeVietnameseText(transfer.note) || "-"}`,
      "",
      ...(transfer.items || []).map((item) => `${item.product?.name || "-"} (${item.product?.sku || "-"}) x ${item.quantity}`),
    ];
    const href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = href; link.download = `phieu-chuyen-kho-${transfer.id}.txt`; link.click();
    URL.revokeObjectURL(href);
  }

  return { assignTransferReceiverAction, exportTransferSlip, submitTransfer, updateTransferStatus };
}
