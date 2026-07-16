import { procurementApi } from "@/features/workbench/api/procurementApi";
import { normalizeWorkbenchData } from "@/features/workbench/domain/workbenchPublicApi";

export function registerProcurementLoadTasks({ can, isMounted, queueTask, state }) {
  if (!can("inventory.inbound.create") && !can("workflow.approve") && !can("inventory.read")) return;

  queueTask("yêu cầu nhập hàng", () => procurementApi.listProcurementRequests().then((data) => {
    if (isMounted()) state.setProcurementRequests(normalizeWorkbenchData(data || []));
  }));
}
