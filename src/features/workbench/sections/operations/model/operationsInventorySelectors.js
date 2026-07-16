export function getOperationsBranchInventoryRows({ isExecutiveWorkbench, inventory }) {
  if (!isExecutiveWorkbench) return [];

  const rows = new Map();
  inventory.forEach((item) => {
    const branch = item.warehouse?.branch;
    const key = String(branch?.id || "unknown");
    const current = rows.get(key) || {
      id: key,
      branchName: branch?.name || "Chưa gắn chi nhánh",
      skuCount: 0,
      warehouseCount: 0,
      availableQuantity: 0,
      faultyQuantity: 0,
      updatedAt: item.updatedAt,
      warehouseIds: new Set(),
      productIds: new Set(),
    };

    current.availableQuantity += Number(item.availableQuantity || 0);
    current.faultyQuantity += Number(item.faultyQuantity || 0);
    if (item.warehouse?.id) current.warehouseIds.add(item.warehouse.id);
    if (item.product?.id) current.productIds.add(item.product.id);
    if (new Date(item.updatedAt) > new Date(current.updatedAt)) current.updatedAt = item.updatedAt;
    rows.set(key, current);
  });

  return [...rows.values()]
    .map((row) => ({
      ...row,
      warehouseCount: row.warehouseIds.size,
      skuCount: row.productIds.size,
    }))
    .sort((left, right) => right.availableQuantity - left.availableQuantity);
}

export function getOperationsSlowMovingRows({ isExecutiveWorkbench, inventorySummaryRows }) {
  if (!isExecutiveWorkbench) return [];
  const referenceTime = Date.now();

  return inventorySummaryRows
    .filter((row) => {
      const days = Math.floor((referenceTime - new Date(row.updatedAt).getTime()) / (1000 * 60 * 60 * 24));
      return Number(row.availableQuantity || 0) > 0 && days >= 45;
    })
    .map((row) => ({
      ...row,
      agingDays: Math.floor((referenceTime - new Date(row.updatedAt).getTime()) / (1000 * 60 * 60 * 24)),
    }))
    .sort((left, right) => right.agingDays - left.agingDays);
}

export function getOperationsTransferAvailabilityRows({
  isExecutiveWorkbench,
  inventory,
  productId,
}) {
  if (!isExecutiveWorkbench || !productId) return [];

  const rows = new Map();
  inventory
    .filter((item) => String(item.product?.id) === String(productId))
    .forEach((item) => {
      const branch = item.warehouse?.branch;
      const key = String(branch?.id || "unknown");
      const current = rows.get(key) || {
        id: key,
        branchName: branch?.name || "Chưa gắn chi nhánh",
        availableQuantity: 0,
        faultyQuantity: 0,
        warehouses: new Set(),
      };
      current.availableQuantity += Number(item.availableQuantity || 0);
      current.faultyQuantity += Number(item.faultyQuantity || 0);
      if (item.warehouse?.name) current.warehouses.add(item.warehouse.name);
      rows.set(key, current);
    });

  return [...rows.values()]
    .map((row) => ({ ...row, warehouses: [...row.warehouses].join(", ") }))
    .sort((left, right) => right.availableQuantity - left.availableQuantity);
}
