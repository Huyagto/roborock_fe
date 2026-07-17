import { createImportLine, createStocktakingLine, createTransferLine } from "@/features/workbench/domain/workbenchPublicApi";
import { findSelectedProcurementOption, getProcurementProductId } from "@/features/workbench/sections/procurement/model/procurementOptionModel";

export default function useWarehouseLineActions({ getInventorySystemQuantity, importForm, inventory, procurementProductOptionMap, procurementProductOptions, setImportForm, setStocktakingForm, setTransferForm, transferForm, transferSourceProductOptions }) {
  function updateTransferItem(index, field, value) {
    setTransferForm((current) => {
      const nextItems = (current.items || []).map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value } : item
      ));
      const firstItem = nextItems[0] || createTransferLine();
      return {
        ...current,
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        items: nextItems,
      };
    });
  }

  function addTransferItem() {
    setTransferForm((current) => {
      const selectedIds = new Set((current.items || []).map((item) => String(item.productId || "")).filter(Boolean));
      const nextProductId = transferSourceProductOptions.find((option) => !selectedIds.has(String(option.id)))?.id
        || current.items?.[0]?.productId
        || current.productId
        || transferForm.productId;

      return {
        ...current,
        items: [...(current.items || []), createTransferLine(nextProductId)],
      };
    });
  }

  function removeTransferItem(index) {
    setTransferForm((current) => {
      const nextItems = (current.items || []).filter((_, itemIndex) => itemIndex !== index);
      const fallbackItems = nextItems.length ? nextItems : [createTransferLine(current.items?.[0]?.productId || current.productId)];
      const firstItem = fallbackItems[0];
      return {
        ...current,
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        items: fallbackItems,
      };
    });
  }

  function updateImportItem(index, field, value) {
    setImportForm((current) => {
      const nextItems = (current.items || []).map((item, itemIndex) => (
        itemIndex === index ? { ...item, [field]: value } : item
      ));
      const firstItem = nextItems[0] || createImportLine();
      const supplierMeta = findSelectedProcurementOption({
        productId: firstItem.productId,
        procurementProductOptions,
        procurementProductOptionMap,
      });
      return {
        ...current,
        supplierId: supplierMeta?.supplierId || "",
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        importPrice: firstItem.importPrice === "" ? "0" : firstItem.importPrice,
        items: nextItems,
      };
    });
  }

  function addImportItem() {
    setImportForm((current) => {
      const selectedIds = new Set((current.items || []).map((item) => String(item.productId || "")).filter(Boolean));
      const nextProductId = getProcurementProductId(
        procurementProductOptions.find((option) => !selectedIds.has(getProcurementProductId(option))),
      )
        || current.items?.[0]?.productId
        || importForm.productId;

      return {
        ...current,
        items: [...(current.items || []), createImportLine(nextProductId)],
      };
    });
  }

  function removeImportItem(index) {
    setImportForm((current) => {
      const nextItems = (current.items || []).filter((_, itemIndex) => itemIndex !== index);
      const fallbackItems = nextItems.length ? nextItems : [createImportLine(current.items?.[0]?.productId || current.productId)];
      const firstItem = fallbackItems[0];
      const supplierMeta = findSelectedProcurementOption({
        productId: firstItem.productId,
        procurementProductOptions,
        procurementProductOptionMap,
      });
      return {
        ...current,
        supplierId: supplierMeta?.supplierId || "",
        productId: firstItem.productId,
        quantity: firstItem.quantity,
        importPrice: firstItem.importPrice === "" ? "0" : firstItem.importPrice,
        items: fallbackItems,
      };
    });
  }

  function updateStocktakingItem(index, field, value) {
    setStocktakingForm((current) => {
      const nextItems = (current.items || []).map((item, itemIndex) => {
        if (itemIndex !== index) return item;
        const nextItem = { ...item, [field]: value };
        if (field === "productId") {
          nextItem.systemQuantity = String(getInventorySystemQuantity(current.warehouseId, value));
          nextItem.actualQuantity = nextItem.systemQuantity;
        }
        return nextItem;
      });
      const firstItem = nextItems[0] || createStocktakingLine();
      return {
        ...current,
        productId: firstItem.productId,
        systemQuantity: firstItem.systemQuantity,
        actualQuantity: firstItem.actualQuantity,
        items: nextItems,
      };
    });
  }

  function addStocktakingItem() {
    setStocktakingForm((current) => {
      const selectedIds = new Set((current.items || []).map((item) => String(item.productId)).filter(Boolean));
      const nextProductId = inventory.find((row) => (
        String(row.warehouse?.id || row.warehouseId) === String(current.warehouseId)
        && !selectedIds.has(String(row.product?.id || row.productId))
      ))?.product?.id || inventory.find((row) => (
        String(row.warehouse?.id || row.warehouseId) === String(current.warehouseId)
        && !selectedIds.has(String(row.productId))
      ))?.productId;
      if (!nextProductId) return current;
      const productId = String(nextProductId);
      return {
        ...current,
        items: [
          ...(current.items || []),
          createStocktakingLine(productId, getInventorySystemQuantity(current.warehouseId, productId)),
        ],
      };
    });
  }

  function removeStocktakingItem(index) {
    setStocktakingForm((current) => {
      const nextItems = (current.items || []).filter((_, itemIndex) => itemIndex !== index);
      const fallbackItems = nextItems.length ? nextItems : [createStocktakingLine(current.items?.[0]?.productId || current.productId)];
      const firstItem = fallbackItems[0];
      return {
        ...current,
        productId: firstItem.productId,
        systemQuantity: firstItem.systemQuantity,
        actualQuantity: firstItem.actualQuantity,
        items: fallbackItems,
      };
    });
  }


  return { addImportItem, addStocktakingItem, addTransferItem, removeImportItem, removeStocktakingItem, removeTransferItem, updateImportItem, updateStocktakingItem, updateTransferItem };
}
