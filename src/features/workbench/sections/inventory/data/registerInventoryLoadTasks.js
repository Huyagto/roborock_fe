import { inventoryApi } from "@/features/workbench/api/inventoryApi";
import { workbenchCoreApi } from "@/features/workbench/api/workbenchCoreApi";
import { normalizeWorkbenchData } from "@/features/workbench/domain/workbenchPublicApi";
import { normalizeImportReceiptsResponse } from "../model/importReceiptModel";

export function registerInventoryLoadTasks({ can, capabilities, isMounted, queueTask, state }) {
  if (can("inventory.read") || can("stocktake.read") || can("workflow.approve")) {
    queueTask("kho", () => workbenchCoreApi.listWarehouses().then((data) => {
      if (isMounted()) state.setWarehouses(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.read") || can("pos.sale.create")) {
    queueTask("tồn kho", () => inventoryApi.listInventory().then((data) => {
      if (isMounted()) state.setInventory(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.read") || can("inventory.outbound.create") || can("inventory.inbound.create")) {
    queueTask("lịch sử tồn kho", () => inventoryApi.listInventoryHistory().then((data) => {
      if (isMounted()) state.setInventoryHistory(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.read")) {
    queueTask("điều chuyển", () => inventoryApi.listTransfers().then((data) => {
      if (isMounted()) state.setTransfers(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.outbound.create")) {
    queueTask("yêu cầu lấy hàng", () => inventoryApi.listWarehousePickRequests().then((data) => {
      if (isMounted()) state.setPickRequests(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.inbound.create") || can("workflow.approve")) {
    queueTask("phiếu nhập", () => inventoryApi.listImportReceipts().then((data) => {
      if (!isMounted()) return;
      const normalized = normalizeWorkbenchData(normalizeImportReceiptsResponse(data));
      state.setImportReceipts(normalized.items);
      state.setSuppliers(normalized.suppliers);
    }));
  }
  if (can("stocktake.read") || can("workflow.approve")) {
    queueTask("kiểm kê", () => inventoryApi.listStocktakings().then((data) => {
      if (isMounted()) state.setStocktakings(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("repair.read") || can("workflow.approve") || capabilities.canUseOperationsViews || capabilities.canUseBodViews || capabilities.canUseTechViews) {
    queueTask("hàng lỗi", () => inventoryApi.listFaultyProducts().then((data) => {
      if (isMounted()) state.setFaultyProducts(normalizeWorkbenchData(data || []));
    }));
  }
}
