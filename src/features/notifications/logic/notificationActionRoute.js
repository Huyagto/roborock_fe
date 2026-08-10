const ROLE_ROOTS = {
  "warehouse-staff": "/staff/warehouse-staff",
  "tech-staff": "/staff/tech-staff",
  "service-staff": "/staff/service-staff",
  supervisor: "/admin/supervisor",
  operations: "/admin/operations",
  bod: "/admin/bod",
};

const STOCKTAKING_ROUTES = {
  "warehouse-staff": "/staff/warehouse-staff?section=stocktake&view=list",
  supervisor: "/admin/supervisor?section=approvals&view=warehouse-approvals&subview=stocktake",
  operations: "/admin/operations?section=approvals&view=stocktake",
};

function notificationText(notification) {
  return `${notification?.title || ""} ${notification?.message || ""}`.toLowerCase();
}

function safeRoleActionUrl(value, roleScope) {
  const root = ROLE_ROOTS[roleScope];
  if (!root || typeof value !== "string" || !value.startsWith(root)) return "";
  if (value.startsWith("//")) return "";
  return value;
}

function transferRoute(notification, roleScope) {
  if (roleScope === "warehouse-staff") {
    const text = notificationText(notification);
    const receivesAtDestination = /phân công nhận|sẵn sàng nhận|kiểm tra lô hàng|receive|inbound/.test(text)
      || String(notification?.actionUrl || "").includes("section=inboundQueue");
    return receivesAtDestination
      ? "/staff/warehouse-staff?section=inboundQueue"
      : "/staff/warehouse-staff?section=outboundQueue";
  }
  if (roleScope === "supervisor") return "/admin/supervisor?section=approvals&view=branch-transfers";
  if (roleScope === "operations") return "/admin/operations?section=transferHub";
  return "";
}

function afterSalesRoute(notification, roleScope) {
  const text = notificationText(notification);
  const externalRepair = /sửa ngoài|sửa chữa mock|đơn vị sửa chữa|external repair/.test(text);
  if (roleScope === "warehouse-staff") {
    return externalRepair
      ? "/staff/warehouse-staff?section=repairs&view=externalRepairs"
      : "/staff/warehouse-staff?section=repairs";
  }
  if (roleScope === "tech-staff") return "/staff/tech-staff?section=quality";
  if (roleScope === "supervisor") {
    return externalRepair
      ? "/admin/supervisor?section=tickets&view=externalRepairs"
      : "/admin/supervisor?section=tickets";
  }
  if (roleScope === "operations") return "/admin/operations?section=faultyOps";
  if (roleScope === "bod") return "/admin/bod?section=bodFaulty";
  if (roleScope === "service-staff") return "/staff/service-staff?section=tickets";
  return "";
}

export function getStocktakingNotificationActionUrl(notification, roleScope) {
  if (String(notification?.entityType || "").toUpperCase() !== "STOCKTAKING") return "";
  const baseUrl = STOCKTAKING_ROUTES[roleScope];
  if (!baseUrl) return "";
  const entityId = String(notification?.entityId || "").trim();
  return entityId ? `${baseUrl}&stocktakingId=${encodeURIComponent(entityId)}` : baseUrl;
}

export function getNotificationActionUrl(notification, roleScope) {
  const entityType = String(notification?.entityType || "").trim().toUpperCase();
  if (!entityType) {
    const safeActionUrl = safeRoleActionUrl(notification?.actionUrl, roleScope);
    if (safeActionUrl) return safeActionUrl;

    // Older service notifications were stored without workflow metadata.
    if (roleScope === "service-staff" && /\bonline\b|\border\b/.test(notificationText(notification))) {
      return "/staff/service-staff?section=onlineOrders";
    }
    return "";
  }

  if (entityType === "STOCKTAKING") {
    return getStocktakingNotificationActionUrl(notification, roleScope);
  }
  if (entityType === "PURCHASE_ORDER") {
    if (roleScope === "warehouse-staff") return "/staff/warehouse-staff?section=inboundQueue";
    if (roleScope === "supervisor") return "/admin/supervisor?section=approvals&approval-view=supplierReceipts";
    if (roleScope === "operations") return "/admin/operations?section=transferHub";
    if (roleScope === "bod") return "/admin/bod?section=bodProcurement";
  }
  if (entityType === "TRANSFER_REQUEST") return transferRoute(notification, roleScope);
  if (entityType === "PROCUREMENT_REQUEST") {
    if (roleScope === "warehouse-staff") return "/staff/warehouse-staff?section=transferCreate";
    if (roleScope === "supervisor") return "/admin/supervisor?section=approvals&approval-view=branchApprovals&view=warehouse-approvals";
    if (roleScope === "operations") return "/admin/operations?section=transferHub";
    if (roleScope === "bod") return "/admin/bod?section=approvals&approval-view=procurement";
  }
  if (entityType === "SUPPLIER_RETURN_CASE") {
    if (roleScope === "warehouse-staff") return "/staff/warehouse-staff?section=repairs&view=supplierReturn&supplier-return=tracking";
    if (roleScope === "supervisor") return "/admin/supervisor?section=approvals&approval-view=supplierReturns";
    if (roleScope === "operations") return "/admin/operations?section=faultyOps";
    if (roleScope === "bod") return "/admin/bod?section=approvals&approval-view=supplierReturns";
  }
  if (entityType === "AFTER_SALES_CASE") return afterSalesRoute(notification, roleScope);
  if (["ORDER", "ONLINE_ORDER", "POS_ORDER"].includes(entityType)) {
    if (roleScope === "warehouse-staff") return "/staff/warehouse-staff?section=outboundQueue&queue=orders";
    if (roleScope === "service-staff") return "/staff/service-staff?section=onlineOrders";
    if (roleScope === "supervisor") return "/admin/supervisor?section=onlineOrders";
  }
  if (entityType === "CUSTOMER_TICKET") {
    if (roleScope === "service-staff") return "/staff/service-staff?section=tickets";
    if (roleScope === "supervisor") return "/admin/supervisor?section=tickets";
  }
  if (entityType === "PRODUCT") {
    if (roleScope === "warehouse-staff") return "/staff/warehouse-staff?section=transferCreate";
    if (roleScope === "supervisor") return "/admin/supervisor?section=inventory";
  }

  return safeRoleActionUrl(notification?.actionUrl, roleScope);
}