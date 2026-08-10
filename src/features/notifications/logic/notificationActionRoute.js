const STOCKTAKING_ROUTES = {
  "warehouse-staff": "/staff/warehouse-staff?section=stocktake&view=list",
  supervisor: "/admin/supervisor?section=approvals&view=warehouse-approvals&subview=stocktake",
  operations: "/admin/operations?section=approvals&view=stocktake",
};

export function getStocktakingNotificationActionUrl(notification, roleScope) {
  if (String(notification?.entityType || "").toUpperCase() !== "STOCKTAKING") {
    return "";
  }

  const baseUrl = STOCKTAKING_ROUTES[roleScope];
  if (!baseUrl) return "";

  const entityId = String(notification?.entityId || "").trim();
  return entityId
    ? `${baseUrl}&stocktakingId=${encodeURIComponent(entityId)}`
    : baseUrl;
}
