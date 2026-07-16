import { workbenchCoreApi } from "@/features/workbench/api/workbenchCoreApi";
import { normalizeWorkbenchData } from "@/features/workbench/domain/workbenchPublicApi";

export function registerCoreLoadTasks({ can, isMounted, queueTask, state }) {
  if (can("inventory.read") || can("analytics.read") || can("pos.sale.create") || can("repair.read") || can("user.read") || can("branch.read") || can("customer.read")) {
    queueTask("tổng quan", () => workbenchCoreApi.getOverview().then((data) => {
      if (isMounted()) state.setOverview(normalizeWorkbenchData(data));
    }));
    queueTask("chi nhánh", () => workbenchCoreApi.listBranches().then((data) => {
      if (isMounted()) state.setBranches(normalizeWorkbenchData(data || []));
    }));
  }

  if (can("notification.read") || can("pos.sale.create") || can("customer.read") || can("repair.read") || can("workflow.approve") || can("user.read")) {
    queueTask("thông báo", () => workbenchCoreApi.listNotifications().then((data) => {
      if (isMounted()) state.setNotifications(normalizeWorkbenchData(data || []));
    }));
  }
}
