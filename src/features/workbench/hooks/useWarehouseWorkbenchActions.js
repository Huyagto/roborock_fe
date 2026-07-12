import workbenchApi from "@/features/workbench/api/workbenchApi";
import useWarehouseLineActions from "./useWarehouseLineActions";
import { createImportLine, createStocktakingLine, dateTime, normalizeVietnameseText } from "@/features/workbench/utils/workbenchShared";
import { findSelectedProcurementOption, getProcurementProductId } from "@/features/workbench/utils/procurementOptionHelpers";
import { normalizeImportReceiptsResponse } from "@/features/workbench/utils/productSupplierHelpers";
import { faultyProductSchema, stocktakingSchema, warehouseImportSchema, warehouseTransferSchema } from "@/features/workbench/validation/workbenchFormSchemas";

export default function useWarehouseWorkbenchActions({
  can, canCreateOutbound, canUseSupervisorViews, faultyForm, getInventorySystemQuantity,
  importForm, inventory, procurementProductOptionMap, procurementProductOptions,
  procurementReceiveForm, setError, setFaultyProducts, setImportForm, setImportReceipts,
  setInventory, setLoading, setMessage, setPickRequests, setPosOrders, setProcurementRequests,
  setStocktakingForm, setStocktakings, setSuppliers, setTransferForm, setTransfers, stocktakingForm,
  stocktakings, transferForm, transferSourceProductOptionMap, transferSourceProductOptions,
}) {
  const { addImportItem, addStocktakingItem, addTransferItem, removeImportItem, removeStocktakingItem, removeTransferItem, updateImportItem, updateStocktakingItem, updateTransferItem } = useWarehouseLineActions({ getInventorySystemQuantity, importForm, procurementProductOptionMap, procurementProductOptions, setImportForm, setStocktakingForm, setTransferForm, transferForm, transferSourceProductOptions });

  async function submitTransfer() {
    if (!canCreateOutbound && !canUseSupervisorViews) return;
    if (!transferForm.fromWarehouseId || !transferForm.toWarehouseId) {
      setError("Vui lòng chọn kho đi và kho đến.");
      return;
    }
    if (String(transferForm.fromWarehouseId) === String(transferForm.toWarehouseId)) {
      setError("Kho đi và kho đến phải khác nhau.");
      return;
    }
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const items = (transferForm.items || []).length > 1
        ? (transferForm.items || [])
          .filter((item) => item.productId && Number(item.quantity) > 0)
          .map((item) => ({
            productId: Number(item.productId),
            quantity: Number(item.quantity),
          }))
        : [{
            productId: Number(transferForm.productId || transferForm.items?.[0]?.productId),
            quantity: Number(transferForm.quantity || transferForm.items?.[0]?.quantity || 1),
          }];

      const validation = warehouseTransferSchema.safeParse({ ...transferForm, items });
      if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu chuyển kho không hợp lệ."); return; }

      if (!items.length) {
        setError("Vui lòng chọn ít nhất một sản phẩm để điều phối.");
        return;
      }

      const invalidQuantityItem = items.find((item) => {
        const option = transferSourceProductOptionMap.get(String(item.productId));
        return !option || Number(item.quantity) > Number(option.availableQuantity || 0);
      });
      if (invalidQuantityItem) {
        const option = transferSourceProductOptionMap.get(String(invalidQuantityItem.productId));
        setError(`Số lượng yêu cầu vượt tồn khả dụng của ${option?.product?.name || "sản phẩm đã chọn"}.`);
        return;
      }

      const created = await workbenchApi.createTransfer({
        fromWarehouseId: Number(transferForm.fromWarehouseId),
        toWarehouseId: Number(transferForm.toWarehouseId),
        note: transferForm.note,
        items,
      });
      setTransfers((current) => [created, ...current]);
      setMessage("Đã tạo yêu cầu chuyển kho.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateTransferStatus(id, status) {
    if (!can("workflow.approve")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateTransferStatus(id, { status });
      setTransfers((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setMessage("Đã cập nhật transfer.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitImportReceipt() {
    if (!can("inventory.inbound.create")) return;
    if (!importForm.warehouseId) {
      setError("Vui lòng chọn kho nhập.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const primaryLine = importForm.items?.[0];
      const items = [{
        productId: Number(importForm.productId || primaryLine?.productId),
        quantity: Number(importForm.quantity || primaryLine?.quantity || 1),
        importPrice: 0,
      }];

      const validation = warehouseImportSchema.safeParse({ ...importForm, items });
      if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu nhập kho không hợp lệ."); return; }

      if (!items.length || items.some((item) => !item.productId || item.quantity <= 0)) {
        setError("Vui lòng chọn sản phẩm và nhập số lượng hợp lệ cho phiếu nhập.");
        return;
      }

      const selectedProductMeta = findSelectedProcurementOption({
        productId: items[0]?.productId || importForm.productId,
        procurementProductOptions,
        procurementProductOptionMap,
      });

      const created = await workbenchApi.createImportReceipt({
        warehouseId: Number(importForm.warehouseId),
        supplierId: selectedProductMeta?.supplierId
          ? Number(selectedProductMeta.supplierId)
          : (importForm.supplierId ? Number(importForm.supplierId) : undefined),
        note: importForm.note,
        items,
      });
      setImportReceipts((current) => [created, ...current]);
      setImportForm((current) => ({
        ...current,
        supplierId: "",
        productId: getProcurementProductId(procurementProductOptions[0]),
        quantity: "1",
        importPrice: "0",
        note: "",
        items: [createImportLine(getProcurementProductId(procurementProductOptions[0]))],
      }));
      setMessage("Đã tạo phiếu nhập kho.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitStocktaking() {
    if (!can("stocktake.create")) return;
    if (!stocktakingForm.warehouseId) {
      setError("Vui lòng chọn kho để tạo kiểm kê.");
      return;
    }

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const items = (stocktakingForm.items || []).length > 1
        ? (stocktakingForm.items || [])
          .filter((item) => item.productId)
          .map((item) => ({
            productId: Number(item.productId),
            actualQuantity: Number(item.actualQuantity || 0),
          }))
        : [{
            productId: Number(stocktakingForm.productId || stocktakingForm.items?.[0]?.productId),
            actualQuantity: Number(stocktakingForm.actualQuantity || stocktakingForm.items?.[0]?.actualQuantity || 0),
          }];

      const validation = stocktakingSchema.safeParse({ ...stocktakingForm, items });
      if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu kiểm kê không hợp lệ."); return; }

      if (!items.length || items.some((item) => !item.productId)) {
        setError("Vui lòng chọn ít nhất một sản phẩm để kiểm kê.");
        return;
      }

      const created = await workbenchApi.createStocktaking({
        warehouseId: Number(stocktakingForm.warehouseId),
        note: stocktakingForm.note,
        items,
      });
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
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitFaultyProduct() {
    if (!can("repair.create")) return;
    const validation = faultyProductSchema.safeParse(faultyForm);
    if (!validation.success) { setError(validation.error.issues[0]?.message || "Dữ liệu hàng lỗi không hợp lệ."); return; }
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const created = await workbenchApi.createFaultyProduct({
        warehouseId: Number(faultyForm.warehouseId),
        productId: Number(faultyForm.productId),
        quantity: Number(faultyForm.quantity),
        reason: faultyForm.reason,
      });
      setFaultyProducts((current) => [created, ...current]);
      setMessage("Đã tạo phiếu lỗi.");
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function submitStocktakingReport(id) {
    if (!can("stocktake.create")) return;
    const stocktaking = stocktakings.find((item) => Number(item.id) === Number(id));
    if (!stocktaking) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateStocktakingStatus(id, {
        status: "SUBMITTED",
        items: (stocktaking.items || []).map((item) => ({
          productId: Number(item.product?.id || item.productId),
          actualQuantity: Number(item.actualQuantity || 0),
        })),
      });
      setStocktakings((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      setMessage(`Đã gửi báo cáo kiểm kê #${id} cho supervisor.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  async function confirmProcurementReceipt(request) {
    if (!can("inventory.inbound.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const updated = await workbenchApi.updateProcurementRequestStatus(request.id, {
        status: "COMPLETED",
        items: (request.items || []).map((item, index) => ({
          productId: Number(item.product?.id || item.productId),
          quantity: index === 0
            ? Math.max(1, Number(procurementReceiveForm.quantity || item.quantity || 0))
            : Number(item.quantity || 0),
          estimatedImportPrice: index === 0
            ? 0
            : Number(item.estimatedImportPrice || 0),
        })),
      });
      setProcurementRequests((current) => current.map((item) => (Number(item.id) === Number(updated.id) ? updated : item)));
      const receipts = await workbenchApi.listImportReceipts();
      const normalizedReceipts = normalizeImportReceiptsResponse(receipts);
      setImportReceipts(normalizedReceipts.items);
      setSuppliers(normalizedReceipts.suppliers);
      setMessage(`Đã xác nhận nhập kho cho yêu cầu #${request.id}.`);
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }

  function exportTransferSlip(transfer) {
    if (!transfer || typeof window === "undefined") return;
    const lines = [
      `Phiếu xuất chuyển kho #${transfer.id}`,
      `Kho đi: ${transfer.fromWarehouse?.branch?.name || "-"} / ${transfer.fromWarehouse?.name || "-"}`,
      `Kho đến: ${transfer.toWarehouse?.branch?.name || "-"} / ${transfer.toWarehouse?.name || "-"}`,
      `Trạng thái: ${transfer.status || "-"}`,
      `Ngày tạo: ${dateTime(transfer.createdAt)}`,
      `Ghi chú: ${normalizeVietnameseText(transfer.note) || "-"}`,
      "",
      ...(transfer.items || []).map((item) => `${item.product?.name || "-"} (${item.product?.sku || "-"}) x ${item.quantity}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = `phieu-chuyen-kho-${transfer.id}.txt`;
    link.click();
    URL.revokeObjectURL(href);
  }

  async function completePickRequest(type, id) {
    if (!can("inventory.outbound.create")) return;
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await workbenchApi.completeWarehousePickRequest(type, id);
      setPickRequests((current) => current.filter((item) => !(item.type === type && item.id === id)));
      if (type === "pos") {
        setPosOrders((current) => current.map((item) => (
          Number(item.id) === Number(id) ? { ...item, status: "COMPLETED" } : item
        )));
      }
      if (can("inventory.read")) {
        const nextInventory = await workbenchApi.listInventory();
        setInventory(nextInventory || []);
      }
      setMessage(
        type === "online"
          ? "Đã xuất hàng và bàn giao cho shipper mock."
          : "Đã hoàn tất lấy hàng và cập nhật tồn kho.",
      );
    } catch (nextError) {
      setError(nextError.message);
    } finally {
      setLoading(false);
    }
  }


  return {
    addImportItem, addStocktakingItem, addTransferItem, completePickRequest, confirmProcurementReceipt,
    exportTransferSlip, removeImportItem, removeStocktakingItem, removeTransferItem,
    submitFaultyProduct, submitImportReceipt, submitStocktaking, submitStocktakingReport,
    submitTransfer, updateImportItem, updateStocktakingItem, updateTransferItem, updateTransferStatus,
  };
}
