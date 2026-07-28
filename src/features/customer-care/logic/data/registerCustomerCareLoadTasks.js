import {
  customerCareGateway,
} from "@/features/customer-care/logic/api/customerCareGateway";
import {
  normalizeWorkbenchData,
} from "@/shared/lib/normalizeOperationalData";

export function registerCustomerCareLoadTasks({ can, capabilities, isMounted, queueTask, state }) {
  if (can("customer.read") || can("pos.sale.create")) {
    queueTask("khách hàng", () => customerCareGateway.listCustomers().then((data) => {
      if (isMounted()) state.setCustomers(normalizeWorkbenchData(data || []));
    }));
  }

  if (can("online_order.read") || can("analytics.read")) {
    queueTask("đơn online", () => customerCareGateway.listOnlineOrders().then((data) => {
      if (isMounted()) state.setOnlineOrders(normalizeWorkbenchData(data || []));
    }));
  } else {
    state.setOnlineOrders([]);
  }

  if (capabilities.canUseServiceViews || can("repair.read") || can("pos.sale.create") || can("workflow.approve")) {
    queueTask("ticket khách hàng", () => customerCareGateway.listCustomerTickets().then((data) => {
      if (isMounted()) state.setCustomerTickets(normalizeWorkbenchData(data || []));
    }));
  }
}
