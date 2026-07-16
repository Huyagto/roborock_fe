import { useMemo, useState } from "react";
import { WORKBENCH_TABLE_PAGE_SIZE } from "@/features/workbench/domain/workbenchPublicApi";
import {
  getInventoryHistoryRows,
  getInventoryScopeLabel,
  getInventorySummaryRows,
  getInventoryWarehouseOptions,
  getLowStockRows,
  getSelectedInventoryRow,
} from "@/features/workbench/sections/inventory/model/inventorySelectors";
import { getPagedRows } from "@/shared/lib/pagination";

export default function useInventoryWorkbench({ branches, inventory, inventoryHistory, warehouses }) {
  const [inventoryBranchId, setInventoryBranchId] = useState("");
  const [inventoryWarehouseId, setInventoryWarehouseId] = useState("");
  const [inventoryPage, setInventoryPage] = useState(1);
  const [inventorySearch, setInventorySearch] = useState("");
  const [selectedInventoryId, setSelectedInventoryId] = useState("");
  const inventoryWarehouseOptions = useMemo(
    () => getInventoryWarehouseOptions({ inventoryBranchId, warehouses }),
    [inventoryBranchId, warehouses],
  );
  const inventoryScopeLabel = useMemo(
    () => getInventoryScopeLabel({ branches, warehouses, inventoryBranchId, inventoryWarehouseId }),
    [branches, inventoryBranchId, inventoryWarehouseId, warehouses],
  );
  const inventorySummaryRows = useMemo(
    () => getInventorySummaryRows({ inventory, inventoryBranchId, inventoryWarehouseId, inventorySearch, inventoryScopeLabel }),
    [inventory, inventoryBranchId, inventoryScopeLabel, inventorySearch, inventoryWarehouseId],
  );
  const inventoryTotalPages = Math.max(1, Math.ceil(inventorySummaryRows.length / WORKBENCH_TABLE_PAGE_SIZE));
  const safeInventoryPage = Math.min(inventoryPage, inventoryTotalPages);
  const pagedInventoryRows = useMemo(
    () => getPagedRows(inventorySummaryRows, safeInventoryPage, WORKBENCH_TABLE_PAGE_SIZE),
    [inventorySummaryRows, safeInventoryPage],
  );
  const selectedInventoryRow = useMemo(
    () => getSelectedInventoryRow({ inventorySummaryRows, pagedInventoryRows, selectedInventoryId }),
    [inventorySummaryRows, pagedInventoryRows, selectedInventoryId],
  );
  const lowStockRows = useMemo(() => getLowStockRows(getInventorySummaryRows({
    inventory, inventoryBranchId: "", inventoryWarehouseId: "", inventorySearch: "",
    inventoryScopeLabel: "Tổng kho toàn hệ thống",
  })), [inventory]);
  const inventoryHistoryRows = useMemo(
    () => getInventoryHistoryRows({ inventoryHistory, inventoryWarehouseId, selectedInventoryRow }),
    [inventoryHistory, inventoryWarehouseId, selectedInventoryRow],
  );

  return {
    inventoryBranchId, inventoryHistoryRows, inventoryPage, inventoryScopeLabel, inventorySearch,
    inventorySummaryRows, inventoryTotalPages, inventoryWarehouseId, inventoryWarehouseOptions,
    lowStockRows, pagedInventoryRows, safeInventoryPage, selectedInventoryId, selectedInventoryRow,
    setInventoryBranchId, setInventoryPage, setInventorySearch, setInventoryWarehouseId, setSelectedInventoryId,
  };
}
