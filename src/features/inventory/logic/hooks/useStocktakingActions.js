import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { createStocktakingLine } from "@/features/inventory/logic/model/inventoryFormModel";
import { stocktakingSchema } from "@/features/inventory/logic/validation/inventorySchemas";

export default function useStocktakingActions({ can, inventory, setError, setLoading, setMessage, setStocktakingForm, setStocktakings, stocktakingForm, stocktakings }) {
  async function submitStocktaking() {
    if (!can("stocktake.create")) return;
    if (!stocktakingForm.warehouseId) return setError("Vui lòng chọn kho để tạo kiểm kê.");
    setLoading(true); setMessage(""); setError("");
    try {
      const items = (stocktakingForm.items || []).length > 1
        ? stocktakingForm.items.filter((item) => item.productId).map((item) => ({ productId: Number(item.productId), actualQuantity: Number(item.actualQuantity || 0) }))
        : [{ productId: Number(stocktakingForm.productId || stocktakingForm.items?.[0]?.productId), actualQuantity: Number(stocktakingForm.actualQuantity || stocktakingForm.items?.[0]?.actualQuantity || 0) }];
      const validation = stocktakingSchema.safeParse({ ...stocktakingForm, items });
      if (!validation.success) return setError(validation.error.issues[0]?.message || "Dữ liệu kiểm kê không hợp lệ.");
      if (!items.length || items.some((item) => !item.productId)) return setError("Vui lòng chọn ít nhất một sản phẩm để kiểm kê.");
      if (new Set(items.map((item) => item.productId)).size !== items.length) return setError("Mỗi sản phẩm chỉ được xuất hiện một lần trong đợt kiểm kê.");
      const created = await inventoryGateway.createStocktaking({ warehouseId: Number(stocktakingForm.warehouseId), note: stocktakingForm.note, items });
      setStocktakings((current) => [created, ...current]);
      setStocktakingForm((current) => ({
        ...current,
        productId: String(inventory[0]?.product?.id || ""),
        systemQuantity: String(inventory[0]?.availableQuantity || 0),
        actualQuantity: "0",
        note: "",
        items: [createStocktakingLine(String(inventory[0]?.product?.id || ""), String(inventory[0]?.availableQuantity || 0))],
      }));
      setMessage("Đã tạo đợt kiểm kê.");
    } catch (cause) { setError(cause.message); } finally { setLoading(false); }
  }

  async function submitStocktakingReport(id) {
    if (!can("stocktake.create")) return;
    const stocktaking = stocktakings.find((item) => Number(item.id) === Number(id));
    if (!stocktaking) return;
    setLoading(true); setMessage(""); setError("");
    try {
      let current = stocktaking;
      if (["DRAFT", "RECOUNT_REQUIRED"].includes(current.status)) current = await inventoryGateway.updateStocktakingStatus(id, { status: "COUNTING" });
      const updated = await inventoryGateway.updateStocktakingStatus(id, {
        status: "SUBMITTED",
        items: (stocktaking.items || []).map((item) => ({ productId: Number(item.product?.id || item.productId), actualQuantity: Number(item.actualQuantity || 0) })),
      });
      setStocktakings((rows) => rows.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(`Đã gửi báo cáo kiểm kê #${id} cho supervisor.`);
    } catch (cause) { setError(cause.message); } finally { setLoading(false); }
  }

  return { submitStocktaking, submitStocktakingReport };
}
