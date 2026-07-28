import { serviceApi } from "@/features/workbench/api/serviceApi";
import { normalizeWorkbenchData } from "@/features/workbench/domain/workbenchPublicApi";

export function registerServiceLoadTasks({ can, capabilities, isMounted, queueTask, state }) {
  if (can("customer.read") || can("pos.sale.create")) {
    queueTask("khách hàng", () => serviceApi.listCustomers().then((data) => {
      if (isMounted()) state.setCustomers(normalizeWorkbenchData(data || []));
    }));
  }

  if (can("online_order.read") || can("analytics.read")) {
    queueTask("đơn online", () => serviceApi.listOnlineOrders().then((data) => {
      if (isMounted()) state.setOnlineOrders(normalizeWorkbenchData(data || []));
    }));
  } else {
    state.setOnlineOrders([]);
  }

  if (capabilities.canUseServiceViews || can("repair.read") || can("pos.sale.create") || can("workflow.approve")) {
    queueTask("ticket khách hàng", () => serviceApi.listCustomerTickets().then((data) => {
      if (isMounted()) state.setCustomerTickets(normalizeWorkbenchData(data || []));
    }));
  }
}
