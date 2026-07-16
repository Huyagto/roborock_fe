import { posApi } from "@/features/workbench/api/posApi";
import { normalizeWorkbenchData } from "@/features/workbench/domain/workbenchPublicApi";

export function registerPosLoadTasks({ can, isMounted, queueTask, state }) {
  if (!can("pos.sale.create") && !can("pos.sale.read") && !can("analytics.read")) return;

  queueTask("đơn POS", () => posApi.listPosOrders().then((data) => {
    if (isMounted()) state.setPosOrders(normalizeWorkbenchData(data || []));
  }));
}
