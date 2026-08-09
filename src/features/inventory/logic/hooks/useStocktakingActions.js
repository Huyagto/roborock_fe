import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";

export default function useStocktakingActions({
  can,
  setError,
  setLoading,
  setMessage,
  setStocktakingForm,
  setStocktakings,
  stocktakingForm,
  stocktakings,
}) {
  const canCreate = can("stocktake.create");
  const canEdit = canCreate || can("stocktake.update");

  async function submitStocktaking() {
    if (!canCreate) return null;
    if (!stocktakingForm.warehouseId) {
      setError("Vui lòng chọn kho để tạo phiếu kiểm kê.");
      return null;
    }
    setLoading(true);
    setMessage("");
    setError("");
    try {
      const created = await inventoryGateway.createStocktaking({
        warehouseId: Number(stocktakingForm.warehouseId),
        note: stocktakingForm.note?.trim() || undefined,
      });
      setStocktakings((current) => [created, ...current]);
      setStocktakingForm((current) => ({ ...current, note: "" }));
      setMessage(
        `Đã tạo ${created.code || `phiếu kiểm kê #${created.id}`} với ${created.summary?.totalItems || 0} mặt hàng.`,
      );
      return created;
    } catch (cause) {
      setError(cause.message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function submitStocktakingReport(id) {
    if (!canEdit) return null;
    const stocktaking = stocktakings.find(
      (item) => Number(item.id) === Number(id),
    );
    if (!stocktaking) return null;
    setLoading(true);
    setMessage("");
    setError("");
    try {
      if (stocktaking.status === "DRAFT") {
        await inventoryGateway.updateStocktakingStatus(id, {
          status: "COUNTING",
        });
      }
      const updated = await inventoryGateway.updateStocktakingStatus(id, {
        status: "SUBMITTED",
      });
      setStocktakings((rows) => rows.map((item) => (
        Number(item.id) === Number(updated.id) ? updated : item
      )));
      setMessage(
        updated.status === "POSTED"
          ? `${updated.code || `Phiếu #${id}`} đã hoàn tất vì không có chênh lệch.`
          : `Đã gửi ${updated.code || `phiếu #${id}`} để xét duyệt chênh lệch.`,
      );
      return updated;
    } catch (cause) {
      setError(cause.message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { submitStocktaking, submitStocktakingReport };
}
