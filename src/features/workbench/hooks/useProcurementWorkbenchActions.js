import workbenchApi from "@/features/workbench/api/workbenchApi";
import { createImportLine, normalizeWorkbenchData } from "@/features/workbench/utils/workbenchShared";
import { findSelectedProcurementOption, getProcurementProductId } from "@/features/workbench/utils/procurementOptionHelpers";
import { warehouseImportSchema } from "@/features/workbench/validation/workbenchFormSchemas";

export default function useProcurementWorkbenchActions({
  importForm, procurementProductOptionMap, procurementProductOptions,
  setError, setImportForm, setLoading, setMessage, setProcurementRequests,
}) {
  async function submitProcurementRequest(successMessage, options = {}) {
    if (!importForm.warehouseId) { setError("Vui lòng chọn kho cần nhập."); return; }
    setLoading(true); setMessage(""); setError("");
    try {
      const items = (importForm.items || []).length > 1
        ? importForm.items.filter((item) => item.productId && Number(item.quantity) > 0).map((item) => ({ productId: Number(item.productId), quantity: Number(item.quantity) }))
        : [{ productId: Number(importForm.productId || importForm.items?.[0]?.productId), quantity: Number(importForm.quantity || importForm.items?.[0]?.quantity || 1) }];
      const validation = warehouseImportSchema.safeParse({ ...importForm, items });
      if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu yêu cầu nhập hàng không hợp lệ."); return; }
      if (!items.length || items.some((item) => !item.productId || item.quantity <= 0)) {
        setError("Vui lòng chọn sản phẩm hợp lệ và nhập số lượng lớn hơn 0."); return;
      }
      const supplierIds = [...new Set(items.map((item) => findSelectedProcurementOption({
        productId: item.productId, procurementProductOptions, procurementProductOptionMap,
      })?.supplierId || "").filter(Boolean))];
      if (supplierIds.length > 1) { setError("Một yêu cầu gửi BOD chỉ nên gom các sản phẩm cùng một nhà cung cấp."); return; }
      const created = normalizeWorkbenchData(await workbenchApi.createProcurementRequest({
        warehouseId: Number(importForm.warehouseId), ...(supplierIds[0] ? { supplierId: Number(supplierIds[0]) } : {}),
        note: importForm.note, items,
      }));
      let submittedRequest = created;
      const firstProductId = getProcurementProductId(procurementProductOptions[0]);
      const resetImportForm = () => setImportForm((current) => ({
        ...current,
        supplierId: "",
        productId: firstProductId,
        quantity: "1",
        importPrice: "",
        note: "",
        items: [createImportLine(firstProductId)],
      }));

      if (options.nextStatus) {
        try {
          submittedRequest = normalizeWorkbenchData(await workbenchApi.updateProcurementRequestStatus(created.id, {
            status: options.nextStatus,
          }));
        } catch {
          setProcurementRequests((current) => [created, ...current]);
          resetImportForm();
          setError(`Đã tạo yêu cầu #${created.id} nhưng chưa thể gửi Operations. Yêu cầu đã được giữ trong hàng chờ duyệt.`);
          return created;
        }
      }

      setProcurementRequests((current) => [submittedRequest, ...current]);
      resetImportForm();
      setMessage(successMessage || "Đã tạo yêu cầu nhập hàng.");
    } catch (error) { setError(error.message); } finally { setLoading(false); }
  }
  const submitSupervisorProcurementRequest = () => submitProcurementRequest("Đã tạo yêu cầu nhập kho gửi supervisor.");
  const submitSupervisorOpsProcurementRequest = () => submitProcurementRequest(
    "Đã tạo và gửi yêu cầu nhập hàng tới Operations.",
    { nextStatus: "SUPERVISOR_APPROVED" },
  );
  return { submitProcurementRequest, submitSupervisorProcurementRequest, submitSupervisorOpsProcurementRequest };
}
