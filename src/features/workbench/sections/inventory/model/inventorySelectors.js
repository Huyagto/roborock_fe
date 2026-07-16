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
  const query = inventorySearch.trim().toLowerCase();
  const filteredRows = inventory.filter((row) => {
    const rowBranchId = row.warehouse?.branch?.id;
    const rowWarehouseId = row.warehouse?.id;
    const matchesBranch = !inventoryBranchId || String(rowBranchId) === String(inventoryBranchId);
    const matchesWarehouse = !inventoryWarehouseId || String(rowWarehouseId) === String(inventoryWarehouseId);
    const matchesSearch = !query
      || row.product?.name?.toLowerCase().includes(query)
      || row.product?.sku?.toLowerCase().includes(query);
    return matchesBranch && matchesWarehouse && matchesSearch;
  });

  const rowsByProduct = new Map();
  filteredRows.forEach((row) => {
    const productId = row.product?.id || row.id;
    const current = rowsByProduct.get(productId) || {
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
    rowsByProduct.set(productId, current);
  });

  return [...rowsByProduct.values()].map((row) => {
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
