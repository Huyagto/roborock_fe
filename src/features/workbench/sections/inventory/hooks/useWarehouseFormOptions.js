import { useCallback, useEffect, useMemo } from "react";
import { createImportLine, createStocktakingLine, createTransferLine } from "@/features/workbench/domain/workbenchPublicApi";
import { findSelectedProcurementOption, getProcurementProductId } from "@/features/workbench/sections/procurement/model/procurementOptionModel";
import { getProductSupplierMeta, mergeProductWithSupplier } from "@/features/workbench/sections/procurement/model/productSupplierModel";

export default function useWarehouseFormOptions({
  importReceipts, inventory, procurementRequests, setImportForm, setStocktakingForm,
  setTransferForm, stocktakingForm, suppliers, transferForm, warehouses,
}) {
  const getInventorySystemQuantity = useCallback((warehouseId, productId) => {
    if (!warehouseId || !productId) return 0;
    return Number(
      inventory.find((row) => (
        String(row.warehouse?.id || row.warehouseId) === String(warehouseId)
        && String(row.product?.id || row.productId) === String(productId)
      ))?.availableQuantity || 0,
    );
  }, [inventory]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStocktakingForm((current) => {
        const nextItems = (current.items || []).map((item) => ({
          ...item,
          systemQuantity: String(getInventorySystemQuantity(current.warehouseId, item.productId)),
        }));
        const firstItem = nextItems[0] || createStocktakingLine();
        return {
          ...current,
          systemQuantity: firstItem.systemQuantity,
          items: nextItems,
        };
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [getInventorySystemQuantity, setStocktakingForm, stocktakingForm.warehouseId]);

  const currentInventoryProducts = useMemo(() => {
    const map = new Map();

    inventory.forEach((row) => {
      if (row?.product?.id) {
        const productId = String(row.product.id);
        map.set(productId, mergeProductWithSupplier(map.get(productId), row.product));
      }
    });

    procurementRequests.forEach((request) => {
      (request.items || []).forEach((item) => {
        const product = item?.product;
        const productId = product?.id || item?.productId;
        if (productId && product) {
          const normalizedProductId = String(productId);
          map.set(
            normalizedProductId,
            mergeProductWithSupplier(map.get(normalizedProductId), product, request?.supplier || null),
          );
        }
      });
    });

    importReceipts.forEach((receipt) => {
      (receipt.items || []).forEach((item) => {
        const product = item?.product;
        const productId = product?.id || item?.productId;
        if (productId && product) {
          const normalizedProductId = String(productId);
          map.set(
            normalizedProductId,
            mergeProductWithSupplier(map.get(normalizedProductId), product, receipt?.supplier || null),
          );
        }
      });
    });

    return [...map.values()];
  }, [importReceipts, inventory, procurementRequests]);

  const transferSourceInventoryRows = useMemo(() => {
    if (!transferForm.fromWarehouseId) return [];

    return inventory.filter(
      (row) => String(row.warehouse?.id || row.warehouseId) === String(transferForm.fromWarehouseId),
    );
  }, [inventory, transferForm.fromWarehouseId]);

  const transferSourceProductOptions = useMemo(() => {
    const options = new Map();

    transferSourceInventoryRows.forEach((row) => {
      const productId = String(row.product?.id || row.productId || "");
      if (!productId) return;

      const current = options.get(productId) || {
        id: productId,
        product: row.product,
        availableQuantity: 0,
        faultyQuantity: 0,
        warehouseName: row.warehouse?.name || "",
      };

      current.availableQuantity += Number(row.availableQuantity || 0);
      current.faultyQuantity += Number(row.faultyQuantity || 0);
      options.set(productId, current);
    });

    return [...options.values()]
      .filter((item) => item.product && Number(item.availableQuantity || 0) > 0)
      .map((item) => ({
        ...item,
        ...getProductSupplierMeta(item.product, suppliers),
      }))
      .sort((left, right) => {
        const quantityDiff = Number(right.availableQuantity || 0) - Number(left.availableQuantity || 0);
        if (quantityDiff !== 0) return quantityDiff;
        return String(left.product?.name || "").localeCompare(String(right.product?.name || ""), "vi");
      });
  }, [suppliers, transferSourceInventoryRows]);

  const transferSourceProductOptionMap = useMemo(() => {
    return new Map(transferSourceProductOptions.map((item) => [String(item.id), item]));
  }, [transferSourceProductOptions]);

  const procurementProductOptions = useMemo(() => {
    return currentInventoryProducts
      .map((product) => {
        const availableQuantityByWarehouse = inventory.reduce((quantities, row) => {
          if (String(row.product?.id || row.productId || "") !== String(product.id)) return quantities;

          const warehouseId = String(row.warehouse?.id || row.warehouseId || "");
          if (!warehouseId) return quantities;

          quantities[warehouseId] = Number(quantities[warehouseId] || 0) + Number(row.availableQuantity || 0);
          return quantities;
        }, {});

        return {
          id: String(product.id),
          productId: String(product.id),
          product,
          availableQuantityByWarehouse,
          ...getProductSupplierMeta(product, suppliers),
        };
      })
      .sort((left, right) => String(left.product?.name || "").localeCompare(String(right.product?.name || ""), "vi"));
  }, [currentInventoryProducts, inventory, suppliers]);

  const procurementProductOptionMap = useMemo(() => {
    const map = new Map();

    procurementProductOptions.forEach((option) => {
      const keys = [
        option.id,
        option.productId,
        option.product?.id,
        option.inventoryId,
      ].filter(Boolean);

      keys.forEach((key) => {
        map.set(String(key), option);
      });
    });

    return map;
  }, [procurementProductOptions]);

  const transferDestinationWarehouses = useMemo(() => {
    const sourceWarehouse = warehouses.find((warehouse) => String(warehouse.id) === String(transferForm.fromWarehouseId));
    const sourceBranchId = String(sourceWarehouse?.branch?.id || sourceWarehouse?.branchId || "");

    const crossBranchOptions = warehouses.filter((warehouse) => {
      if (String(warehouse.id) === String(transferForm.fromWarehouseId)) return false;
      return String(warehouse.branch?.id || warehouse.branchId || "") !== sourceBranchId;
    });

    if (crossBranchOptions.length) return crossBranchOptions;
    return warehouses.filter((warehouse) => String(warehouse.id) !== String(transferForm.fromWarehouseId));
  }, [transferForm.fromWarehouseId, warehouses]);

  useEffect(() => {
    if (!transferSourceProductOptions.length) return;

    const timer = window.setTimeout(() => {
      setTransferForm((current) => {
        const selectedIds = new Set();
        const nextItems = (current.items || [createTransferLine()]).map((item) => {
          const currentProductId = String(item.productId || "");
          const isAvailable = transferSourceProductOptionMap.has(currentProductId);
          const availableOptions = transferSourceProductOptions.filter(
            (option) => option.id === currentProductId || !selectedIds.has(option.id),
          );
          const fallbackOption = availableOptions[0] || transferSourceProductOptions[0];
          const nextProductId = isAvailable ? currentProductId : String(fallbackOption?.id || "");
          if (nextProductId) selectedIds.add(nextProductId);
          const maxQuantity = Number(transferSourceProductOptionMap.get(nextProductId)?.availableQuantity || 0);
          const requestedQuantity = Math.max(1, Number(item.quantity || 1));

          return {
            ...item,
            productId: nextProductId,
            quantity: String(maxQuantity > 0 ? Math.min(requestedQuantity, maxQuantity) : requestedQuantity),
          };
        });

        const firstProductId = String(nextItems[0]?.productId || transferSourceProductOptions[0]?.id || "");
        return {
          ...current,
          productId: firstProductId,
          items: nextItems,
        };
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [setTransferForm, transferSourceProductOptionMap, transferSourceProductOptions]);

  useEffect(() => {
    if (!procurementProductOptions.length) return;

    const timer = window.setTimeout(() => {
      setImportForm((current) => {
        const selectedIds = new Set();
        const nextItems = (current.items || [createImportLine()]).map((item) => {
          const currentProductId = String(item.productId || "");
          const isAvailable = currentProductId && procurementProductOptionMap.has(currentProductId);
          const availableOptions = procurementProductOptions.filter(
            (option) => {
              const optionProductId = getProcurementProductId(option);
              return optionProductId === currentProductId || !selectedIds.has(optionProductId);
            },
          );
          const fallbackProductId = isAvailable
            ? currentProductId
            : getProcurementProductId(availableOptions[0] || procurementProductOptions[0]);

          if (fallbackProductId) {
            selectedIds.add(String(fallbackProductId));
          }

          return {
            ...item,
            productId: fallbackProductId,
          };
        });

        const firstProductId = String(nextItems[0]?.productId || getProcurementProductId(procurementProductOptions[0]));
        const supplierMeta = findSelectedProcurementOption({
          productId: firstProductId,
          procurementProductOptions,
          procurementProductOptionMap,
        });

        return {
          ...current,
          productId: firstProductId,
          supplierId: supplierMeta?.supplierId || "",
          items: nextItems,
        };
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [procurementProductOptionMap, procurementProductOptions, setImportForm]);

  useEffect(() => {
    if (!transferDestinationWarehouses.length) return;

    const hasCurrentDestination = transferDestinationWarehouses.some(
      (warehouse) => String(warehouse.id) === String(transferForm.toWarehouseId),
    );

    if (hasCurrentDestination) return;

    const timer = window.setTimeout(() => {
      setTransferForm((current) => ({
        ...current,
        toWarehouseId: String(transferDestinationWarehouses[0]?.id || ""),
      }));
    }, 0);

    return () => window.clearTimeout(timer);
  }, [setTransferForm, transferDestinationWarehouses, transferForm.toWarehouseId]);


  return {
    currentInventoryProducts, getInventorySystemQuantity, procurementProductOptionMap,
    procurementProductOptions, transferDestinationWarehouses, transferSourceProductOptionMap,
    transferSourceProductOptions,
  };
}
