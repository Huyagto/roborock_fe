import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { faultyProductSchema } from "@/features/inventory/logic/validation/inventorySchemas";

export default function useFaultyProductActions({ can, faultyForm, setError, setFaultyProducts, setLoading, setMessage }) {
  async function submitFaultyProduct() {
    if (!can("repair.create")) return;
    const validation = faultyProductSchema.safeParse(faultyForm);
    if (!validation.success) return setError(validation.error.issues[0]?.message || "Dữ liệu hàng lỗi không hợp lệ.");
    setLoading(true); setMessage(""); setError("");
    try {
      const created = await inventoryGateway.createFaultyProduct({ warehouseId: Number(faultyForm.warehouseId), productId: Number(faultyForm.productId), quantity: Number(faultyForm.quantity), reason: faultyForm.reason });
      setFaultyProducts((current) => [created, ...current]);
      setMessage("Đã tạo phiếu lỗi.");
    } catch (cause) { setError(cause.message); } finally { setLoading(false); }
  }
  return { submitFaultyProduct };
}
