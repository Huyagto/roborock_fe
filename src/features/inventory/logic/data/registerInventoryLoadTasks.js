import { inventoryGateway } from "@/features/inventory/logic/api/inventoryGateway";
import { transfersGateway } from "@/features/transfers/logic/api/transfersGateway";
import { normalizeWorkbenchData } from "@/shared/lib/normalizeOperationalData";
import { normalizeImportReceiptsResponse } from "../model/importReceiptModel";

export function registerInventoryLoadTasks({ can, capabilities, isMounted, queueTask, state }) {
  if (can("inventory.read") || can("stocktake.read") || can("workflow.approve")) {
    queueTask("kho", () => inventoryGateway.listWarehouses().then((data) => {
      if (isMounted()) state.setWarehouses(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.read") || can("pos.sale.create")) {
    queueTask("tồn kho", () => inventoryGateway.listInventory().then((data) => {
      if (isMounted()) state.setInventory(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.read") || can("inventory.outbound.create") || can("inventory.inbound.create")) {
    queueTask("lịch sử tồn kho", () => inventoryGateway.listInventoryHistory().then((data) => {
      if (isMounted()) state.setInventoryHistory(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.read")) {
    queueTask("điều chuyển", () => transfersGateway.list().then((data) => {
      if (isMounted()) state.setTransfers(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.outbound.create")) {
    queueTask("yêu cầu lấy hàng", () => inventoryGateway.listWarehousePickRequests().then((data) => {
      if (isMounted()) state.setPickRequests(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("inventory.inbound.create") || can("workflow.approve")) {
    queueTask("phiếu nhập", () => inventoryGateway.listImportReceipts().then((data) => {
      if (!isMounted()) return;
      const normalized = normalizeWorkbenchData(normalizeImportReceiptsResponse(data));
      state.setImportReceipts(normalized.items);
      state.setSuppliers(normalized.suppliers);
    }));
  }
  if (can("stocktake.read") || can("workflow.approve")) {
    queueTask("kiểm kê", () => inventoryGateway.listStocktakings().then((data) => {
      if (isMounted()) state.setStocktakings(normalizeWorkbenchData(data || []));
    }));
  }
  if (can("repair.read") || can("workflow.approve") || capabilities.canUseOperationsViews || capabilities.canUseBodViews || capabilities.canUseTechViews) {
    queueTask("hàng lỗi", () => inventoryGateway.listFaultyProducts().then((data) => {
      if (isMounted()) state.setFaultyProducts(normalizeWorkbenchData(data || []));
    }));
  }
}
