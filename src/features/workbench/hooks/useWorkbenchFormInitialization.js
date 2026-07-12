import { useEffect } from "react";
import { createImportLine, createStocktakingLine, createTransferLine } from "@/features/workbench/utils/workbenchShared";

export default function useWorkbenchFormInitialization({ branches, inventory, posSaleForm, setFaultyForm, setImportForm, setPosSaleForm, setStocktakingForm, setTransferForm, transferForm, warehouses }) {
  useEffect(() => {
    if (!posSaleForm.branchId && branches.length) {
      window.setTimeout(() => setPosSaleForm((current) => ({ ...current, branchId: String(branches[0].id) })), 0);
    }
  }, [branches, posSaleForm.branchId, setPosSaleForm]);

  useEffect(() => {
    if (!transferForm.fromWarehouseId && warehouses.length) {
      window.setTimeout(() => {
        const firstWarehouse = warehouses[0];
        const firstCrossBranchWarehouse = warehouses.find((warehouse) => (
          String(warehouse.id) !== String(firstWarehouse?.id)
          && String(warehouse.branch?.id || warehouse.branchId || "") !== String(firstWarehouse?.branch?.id || firstWarehouse?.branchId || "")
        ));
        const fallbackDestinationWarehouse = warehouses.find((warehouse) => String(warehouse.id) !== String(firstWarehouse?.id));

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
    if (!transferForm.productId && inventory.length) {
      window.setTimeout(() => {
        setTransferForm((current) => ({
          ...current,
          productId: String(inventory[0].product.id),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId ? { ...item, productId: String(inventory[0].product.id) } : item)),
        }));
        setImportForm((current) => ({
          ...current,
          productId: String(inventory[0].product.id),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId ? { ...item, productId: String(inventory[0].product.id) } : item)),
        }));
        setFaultyForm((current) => ({ ...current, productId: String(inventory[0].product.id) }));
        setStocktakingForm((current) => ({
          ...current,
          productId: String(inventory[0].product.id),
          systemQuantity: String(inventory[0].availableQuantity),
          items: (current.items || []).map((item, index) => (index === 0 && !item.productId
            ? {
                ...item,
                productId: String(inventory[0].product.id),
                systemQuantity: String(inventory[0].availableQuantity),
              }
            : item)),
        }));
      }, 0);
    }
  }, [inventory, setFaultyForm, setImportForm, setStocktakingForm, setTransferForm, transferForm.fromWarehouseId, transferForm.productId, warehouses]);

}
