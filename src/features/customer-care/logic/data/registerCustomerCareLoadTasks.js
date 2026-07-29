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

  // Technical staff load their warranty queue directly from the after-sales
  // workflow. Fetching the full customer-ticket queue here is unused on that
  // screen and blocks its first render when the ticket history is large.
  if (capabilities.canUseServiceViews || can("pos.sale.create") || can("workflow.approve") || (can("repair.read") && !capabilities.canUseTechViews)) {
    queueTask("ticket khách hàng", () => customerCareGateway.listCustomerTickets().then((data) => {
      if (isMounted()) state.setCustomerTickets(normalizeWorkbenchData(data || []));
    }));
  }
}
