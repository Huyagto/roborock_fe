export function getInventoryWarehouseOptions({ inventoryBranchId, warehouses }) {
  if (!inventoryBranchId) return [];
  return warehouses.filter((warehouse) => String(warehouse.branch?.id || warehouse.branchId) === String(inventoryBranchId));
}

export function getInventoryScopeLabel({ branches, warehouses, inventoryBranchId, inventoryWarehouseId }) {
  if (inventoryWarehouseId) {
    const warehouse = warehouses.find((item) => String(item.id) === String(inventoryWarehouseId));
    return warehouse ? `${warehouse.branch?.name || "Chi nhánh"} / ${warehouse.name}` : "Kho đã chọn";
  }
  if (inventoryBranchId) {
    return branches.find((branch) => String(branch.id) === String(inventoryBranchId))?.name || "Chi nhánh đã chọn";
  }
  return "Tổng kho toàn hệ thống";
}

export function getInventorySummaryRows({
  inventory,
  inventoryBranchId,
  inventoryWarehouseId,
  inventorySearch,
  inventoryScopeLabel,
}) {
  const filteredRows = inventory.filter((row) => {
    const rowBranchId = row.warehouse?.branch?.id;
    const rowWarehouseId = row.warehouse?.id;
    const matchesBranch = !inventoryBranchId || String(rowBranchId) === String(inventoryBranchId);
    const matchesWarehouse = !inventoryWarehouseId || String(rowWarehouseId) === String(inventoryWarehouseId);
    const query = inventorySearch.trim().toLowerCase();
    const matchesSearch = !query
      || row.product?.name?.toLowerCase().includes(query)
      || row.product?.sku?.toLowerCase().includes(query);
    return matchesBranch && matchesWarehouse && matchesSearch;
  });

  const map = new Map();
  filteredRows.forEach((row) => {
    const productId = row.product?.id || row.id;
    const current = map.get(productId) || {
      id: productId,
      product: row.product,
      availableQuantity: 0,
      faultyQuantity: 0,
      branchNames: new Set(),
      updatedAt: row.updatedAt,
    };

    current.availableQuantity += Number(row.availableQuantity || 0);
    current.faultyQuantity += Number(row.faultyQuantity || 0);
    if (row.warehouse?.branch?.name) current.branchNames.add(row.warehouse.branch.name);
    if (new Date(row.updatedAt) > new Date(current.updatedAt)) current.updatedAt = row.updatedAt;
    map.set(productId, current);
  });

  return [...map.values()].map((row) => {
    const branchNames = [...row.branchNames];
    return {
      ...row,
      scope: inventoryWarehouseId || inventoryBranchId
        ? inventoryScopeLabel
        : branchNames.length > 1
          ? `Toàn hệ thống (${branchNames.length} chi nhánh)`
          : branchNames[0] || "Toàn hệ thống",
    };
  });
}

export function getSelectedInventoryRow({ inventorySummaryRows, pagedInventoryRows, selectedInventoryId }) {
  if (!selectedInventoryId) return null;

  return inventorySummaryRows.find((row) => String(row.id) === String(selectedInventoryId))
    || pagedInventoryRows.find((row) => String(row.id) === String(selectedInventoryId))
    || null;
}

export function getLowStockRows(inventorySummaryRows) {
  return inventorySummaryRows
    .filter((row) => Number(row.availableQuantity || 0) <= 5)
    .sort((a, b) => Number(a.availableQuantity || 0) - Number(b.availableQuantity || 0));
}

export function getInventoryHistoryRows({ inventoryHistory, inventoryWarehouseId, selectedInventoryRow }) {
  return inventoryHistory.filter((row) => {
    if (inventoryWarehouseId && String(row.warehouse?.id) !== String(inventoryWarehouseId)) return false;
    if (selectedInventoryRow && String(row.product?.id) !== String(selectedInventoryRow.product?.id)) return false;
    return true;
  });
}

export function getApprovedProcurementRows(procurementRequests) {
  return procurementRequests.filter((item) => item.status === "BOD_APPROVED");
}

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
