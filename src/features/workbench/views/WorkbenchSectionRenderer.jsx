import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import ExecutiveWorkbenchRenderer, { EXECUTIVE_SECTION_IDS } from "./renderers/ExecutiveWorkbenchRenderer";
import TechnicalWorkbenchRenderer, { TECHNICAL_SECTION_IDS } from "./renderers/TechnicalWorkbenchRenderer";
import PosWorkbenchRenderer, { POS_CHECKOUT_SECTION_IDS } from "./renderers/PosWorkbenchRenderer";
import CustomerServiceRenderer, { CUSTOMER_SERVICE_SECTION_IDS } from "./renderers/CustomerServiceRenderer";
import InventoryWorkbenchRenderer, { INVENTORY_SECTION_IDS } from "./renderers/InventoryWorkbenchRenderer";
import OrderWorkbenchRenderer, { ORDER_SECTION_IDS } from "./renderers/OrderWorkbenchRenderer";
import GeneralWorkbenchRenderer from "./renderers/GeneralWorkbenchRenderer";
import WorkflowCenterSection from "../sections/workflows/WorkflowCenterSection";

export default function WorkbenchSectionRenderer(contract) {
  const props = Object.assign({}, ...Object.values(contract));
  const { activeId, initialLoading, isBranchWorkbench, canUseServiceViews, canUseSupervisorViews, canUseTechViews } = props;

  if (initialLoading) {
    return <AppRouteLoading variant={isBranchWorkbench ? "staff" : "admin"} fullscreen immediate />;
  }
  if (activeId === "workflowCenter") return <WorkflowCenterSection can={props.can} roleName={props.user?.role?.name || props.user?.role?.code || props.user?.role} />;
  if (EXECUTIVE_SECTION_IDS.has(activeId)) return <ExecutiveWorkbenchRenderer {...props} />;
  if (canUseTechViews && TECHNICAL_SECTION_IDS.has(activeId)) return <TechnicalWorkbenchRenderer {...props} />;
  if (CUSTOMER_SERVICE_SECTION_IDS.has(activeId)) return <CustomerServiceRenderer {...props} />;
  if (POS_CHECKOUT_SECTION_IDS.has(activeId)) return <PosWorkbenchRenderer {...props} />;

  const isInventoryTicket = activeId === "tickets" && !canUseServiceViews && !canUseSupervisorViews;
  if ((INVENTORY_SECTION_IDS.has(activeId) && !(activeId === "repairs" && canUseTechViews)) || isInventoryTicket) {
    return <InventoryWorkbenchRenderer {...props} />;
  }
  if (ORDER_SECTION_IDS.has(activeId)) return <OrderWorkbenchRenderer {...props} />;

  return <GeneralWorkbenchRenderer {...props} />;
}
