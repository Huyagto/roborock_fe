import { useEffect } from "react";
import { createImportLine, createStocktakingLine, createTransferLine } from "@/features/inventory/logic/model/inventoryFormModel";

export default function useWorkbenchFormInitialization({ branches, inventory, posSaleForm, setFaultyForm, setImportForm, setPosSaleForm, setStocktakingForm, setTransferForm, transferForm, warehouses }) {
  useEffect(() => {
    const firstBranch = branches.find((branch) => branch?.id);
    if (!posSaleForm.branchId && firstBranch) {
      window.setTimeout(() => setPosSaleForm((current) => ({ ...current, branchId: String(firstBranch.id) })), 0);
    }
  }, [branches, posSaleForm.branchId, setPosSaleForm]);

  useEffect(() => {
    const validWarehouses = warehouses.filter((warehouse) => warehouse?.id);
    if (!transferForm.fromWarehouseId && validWarehouses.length) {
      window.setTimeout(() => {
        const firstWarehouse = validWarehouses[0];
        const firstCrossBranchWarehouse = validWarehouses.find((warehouse) => (
          String(warehouse.id) !== String(firstWarehouse?.id)
          && String(warehouse.branch?.id || warehouse.branchId || "") !== String(firstWarehouse?.branch?.id || firstWarehouse?.branchId || "")
        ));
        const fallbackDestinationWarehouse = validWarehouses.find((warehouse) => String(warehouse.id) !== String(firstWarehouse?.id));

        setTransferForm((current) => ({
          ...current,
          fromWarehouseId: String(firstWarehouse?.id || ""),
          toWarehouseId: String(firstCrossBranchWarehouse?.id || fallbackDestinationWarehouse?.id || firstWarehouse?.id || ""),
          items: current.items?.length ? current.items : [createTransferLine()],
        }));
        setImportForm((current) => ({ ...current, warehouseId: String(firstWarehouse?.id || ""), items: current.items?.length ? current.items : [createImportLine()] }));
        setFaultyForm((current) => ({ ...current, warehouseId: String(firstWarehouse?.id || "") }));
        setStocktakingForm((current) => ({ ...current, warehouseId: String(firstWarehouse?.id || ""), items: current.items?.length ? current.items : [createStocktakingLine()] }));
      }, 0);
    }
    const firstInventory = inventory.find((row) => row?.product?.id);
    if (!transferForm.productId && firstInventory) {
      window.setTimeout(() => {
        setTransferForm((current) => ({
          ...current,
          productId: String(firstInventory.product.id),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId ? { ...item, productId: String(firstInventory.product.id) } : item)),
        }));
        setImportForm((current) => ({
          ...current,
          productId: String(firstInventory.product.id),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId ? { ...item, productId: String(firstInventory.product.id) } : item)),
        }));
        setFaultyForm((current) => ({ ...current, productId: String(firstInventory.product.id) }));
        setStocktakingForm((current) => ({
          ...current,
          productId: String(firstInventory.product.id),
          systemQuantity: String(firstInventory.availableQuantity),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId
            ? {
                ...item,
                productId: String(firstInventory.product.id),
                systemQuantity: String(firstInventory.availableQuantity),
              }
            : item)),
        }));
      }, 0);
    }
  }, [inventory, setFaultyForm, setImportForm, setStocktakingForm, setTransferForm, transferForm.fromWarehouseId, transferForm.productId, warehouses]);

}
