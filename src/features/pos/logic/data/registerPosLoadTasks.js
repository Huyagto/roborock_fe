import { posGateway } from "@/features/pos/logic/api/posGateway";
import { normalizeWorkbenchData } from "@/shared/lib/normalizeOperationalData";

export function registerPosLoadTasks({ can, isMounted, queueTask, state }) {
  if (!can("pos.sale.create") && !can("pos.sale.read") && !can("analytics.read")) return;

  queueTask("đơn POS", () => posGateway.listPosOrders().then((data) => {
    if (isMounted()) state.setPosOrders(normalizeWorkbenchData(data || []));
  }));
}
