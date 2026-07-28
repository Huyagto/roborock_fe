import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import ExecutiveWorkbenchRenderer, { EXECUTIVE_SECTION_IDS } from "./renderers/ExecutiveWorkbenchRenderer";
import TechnicalWorkbenchRenderer, { TECHNICAL_SECTION_IDS } from "./renderers/TechnicalWorkbenchRenderer";
import PosWorkbenchRenderer, {
  POS_CHECKOUT_SECTION_IDS,
} from "@/features/pos/components/PosWorkbenchRenderer";
import CustomerCareRenderer, {
  CUSTOMER_SERVICE_SECTION_IDS,
} from "@/features/customer-care/components/CustomerCareRenderer";
import InventoryWorkbenchRenderer, { INVENTORY_SECTION_IDS } from "@/features/inventory/components/InventoryWorkbenchRenderer";
import OrderWorkbenchRenderer, { ORDER_SECTION_IDS } from "./renderers/OrderWorkbenchRenderer";
import GeneralWorkbenchRenderer from "./renderers/GeneralWorkbenchRenderer";

function selectFields(source, fields) {
  return Object.fromEntries(fields.map((field) => [field, source?.[field]]));
}

export default function WorkbenchSectionRenderer(contract) {
  const presentation = selectFields(contract.actions, [
    "money", "formatCountBadge", "getCustomerLabel", "getCustomerContact",
    "getNotificationTitle", "getNotificationBody", "getTicketTypeLabel",
    "getTechClassificationLabel", "getTechRecommendationLabel", "getUserStatusLabel",
    "dateTime", "normalizeVietnameseText", "getOnlineOrderStatusLabel",
    "getPosOrderStatusLabel", "getWarehousePickRequestStatusLabel", "user",
  ]);
  const base = { ...contract.core, ...presentation };
  const { activeId, initialLoading, isBranchWorkbench, canUseServiceViews, canUseSupervisorViews, canUseTechViews } = base;

  if (initialLoading) {
    return <AppRouteLoading variant={isBranchWorkbench ? "staff" : "admin"} fullscreen immediate />;
  }
  const serviceActions = selectFields(contract.actions, [
    "syncServiceOrderForm", "submitOnlineOrderUpdate", "updateOnlineOrderStatus",
    "createShippingOrder", "simulateShippingDelivered", "requestWarehouseForOnlineOrder",
    "submitCustomerTicket", "updateCustomerTicketStatusAction", "startCustomerEdit",
    "startCustomerCreate", "submitCustomerForm", "markNotificationRead",
    "markAllNotificationsRead", "refreshNotifications", "cancelPosOrder", "printInvoice", "exportInvoice",
  ]);
  const serviceProps = { ...base, ...contract.service, ...contract.customers, ...contract.pos, ...serviceActions };
  if (canUseServiceViews && CUSTOMER_SERVICE_SECTION_IDS.has(activeId)) return <CustomerCareRenderer {...serviceProps} />;
  if (EXECUTIVE_SECTION_IDS.has(activeId)) {
    const actions = selectFields(contract.actions, ["updateTransferStatus", "updateProcurementStatusAction", "createProcurementInternalTransferAction"]);
    return <ExecutiveWorkbenchRenderer {...base} {...contract.operations} {...contract.administration} {...contract.reporting} {...contract.inventory} {...contract.procurement} {...contract.warehouse} {...contract.pos} {...contract.service} {...actions} />;
  }
  if (canUseTechViews && TECHNICAL_SECTION_IDS.has(activeId)) {
    const actions = selectFields(contract.actions, ["updateFaultyStatus"]);
    return <TechnicalWorkbenchRenderer {...base} {...contract.technical} {...contract.inventory} {...contract.customers} {...actions} />;
  }
  if (CUSTOMER_SERVICE_SECTION_IDS.has(activeId)) return <CustomerCareRenderer {...serviceProps} />;
  if (POS_CHECKOUT_SECTION_IDS.has(activeId)) {
    const actions = selectFields(contract.actions, [
      "addProductToCart", "requestWarehouseForPosProduct", "applyPromoCode", "updateCartQuantity",
      "updateCashReceived", "cashChange", "cashShortage", "posCartSubtotal", "promoDiscount",
      "posCartTotal", "submitPosSale", "safePosPage", "posTotalPages",
    ]);
    return <PosWorkbenchRenderer {...base} {...contract.pos} {...contract.customers} {...actions} />;
  }

  const isInventoryTicket = activeId === "tickets" && !canUseServiceViews && !canUseSupervisorViews;
  if ((INVENTORY_SECTION_IDS.has(activeId) && !(activeId === "repairs" && canUseTechViews)) || isInventoryTicket) {
    const actions = selectFields(contract.actions, [
      "submitTransfer", "addTransferItem", "removeTransferItem", "updateTransferItem",
      "submitProcurementRequest", "submitSupervisorProcurementRequest", "addImportItem", "removeImportItem", "updateImportItem",
      "completePickRequest", "rejectPickRequest", "submitStocktaking", "submitStocktakingReport", "approveStocktakingReport",
      "addStocktakingItem", "removeStocktakingItem", "updateStocktakingItem", "submitFaultyProduct",
      "confirmProcurementReceipt", "updateTransferStatus", "assignTransferReceiverAction", "exportTransferSlip",
    ]);
    return <InventoryWorkbenchRenderer {...base} {...contract.inventory} {...contract.warehouse} {...contract.procurement} {...contract.technical} {...actions} />;
  }
  if (ORDER_SECTION_IDS.has(activeId)) return <OrderWorkbenchRenderer {...serviceProps} />;

  return <GeneralWorkbenchRenderer {...base} {...contract.operations} {...contract.administration} {...contract.people} {...contract.reporting} {...contract.procurement} {...contract.warehouse} {...contract.pos} {...contract.service} {...contract.actions} />;
}
