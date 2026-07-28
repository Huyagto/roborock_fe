import { procurementGateway } from "@/features/procurement/logic/api/procurementGateway";
import { normalizeWorkbenchData } from "@/shared/lib/normalizeOperationalData";

export function registerProcurementLoadTasks({ can, isMounted, queueTask, state }) {
  if (!can("inventory.inbound.create") && !can("workflow.approve") && !can("inventory.read")) return;

  queueTask("yêu cầu nhập hàng", () => procurementGateway.listProcurementRequests().then((data) => {
    if (isMounted()) state.setProcurementRequests(normalizeWorkbenchData(data || []));
  }));
}
