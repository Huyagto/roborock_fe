import assert from "node:assert/strict";
import test from "node:test";
import {
  getNotificationActionUrl,
  getStocktakingNotificationActionUrl,
} from "../../../src/features/notifications/logic/notificationActionRoute.js";

const stocktaking = { entityType: "STOCKTAKING", entityId: 12 };

test("stocktaking notifications open the matching workflow for each internal role", () => {
  assert.equal(getStocktakingNotificationActionUrl(stocktaking, "warehouse-staff"), "/staff/warehouse-staff?section=stocktake&view=list&stocktakingId=12");
  assert.equal(getStocktakingNotificationActionUrl(stocktaking, "supervisor"), "/admin/supervisor?section=approvals&view=warehouse-approvals&subview=stocktake&stocktakingId=12");
  assert.equal(getStocktakingNotificationActionUrl(stocktaking, "operations"), "/admin/operations?section=approvals&view=stocktake&stocktakingId=12");
});

test("supplier receipt notifications open receiving instead of outbound", () => {
  const notification = { entityType: "PURCHASE_ORDER", actionUrl: "/staff/warehouse-staff?section=outboundQueue" };
  assert.equal(getNotificationActionUrl(notification, "warehouse-staff"), "/staff/warehouse-staff?section=inboundQueue");
  assert.equal(getNotificationActionUrl(notification, "supervisor"), "/admin/supervisor?section=approvals&approval-view=supplierReceipts");
});

test("transfer notifications distinguish source outbound and destination inbound", () => {
  assert.equal(
    getNotificationActionUrl({ entityType: "TRANSFER_REQUEST", title: "Transfer #8 ready for outbound" }, "warehouse-staff"),
    "/staff/warehouse-staff?section=outboundQueue",
  );
  assert.equal(
    getNotificationActionUrl({ entityType: "TRANSFER_REQUEST", title: "Bạn được phân công nhận transfer #8" }, "warehouse-staff"),
    "/staff/warehouse-staff?section=inboundQueue",
  );
  assert.equal(
    getNotificationActionUrl({ entityType: "TRANSFER_REQUEST" }, "supervisor"),
    "/admin/supervisor?section=approvals&view=branch-transfers",
  );
});

test("after-sales notifications ignore stale workflowCenter URLs", () => {
  const notification = { entityType: "AFTER_SALES_CASE", actionUrl: "/staff/tech-staff?section=workflowCenter&domain=afterSales" };
  assert.equal(getNotificationActionUrl(notification, "tech-staff"), "/staff/tech-staff?section=quality");
  assert.equal(getNotificationActionUrl(notification, "supervisor"), "/admin/supervisor?section=tickets");
});

test("supplier returns open the role-specific approval workspace", () => {
  const notification = { entityType: "SUPPLIER_RETURN_CASE" };
  assert.equal(getNotificationActionUrl(notification, "warehouse-staff"), "/staff/warehouse-staff?section=repairs&view=supplierReturn&supplier-return=tracking");
  assert.equal(getNotificationActionUrl(notification, "operations"), "/admin/operations?section=faultyOps");
  assert.equal(getNotificationActionUrl(notification, "bod"), "/admin/bod?section=approvals&approval-view=supplierReturns");
});

test("unknown notifications only keep URLs inside the current role workspace", () => {
  assert.equal(
    getNotificationActionUrl({ entityType: "OTHER", actionUrl: "/staff/warehouse-staff?section=inventory" }, "warehouse-staff"),
    "/staff/warehouse-staff?section=inventory",
  );
  assert.equal(
    getNotificationActionUrl({ entityType: "OTHER", actionUrl: "/admin/bod?section=logs" }, "warehouse-staff"),
    "",
  );
});
test("legacy service order notifications without workflow metadata open online orders", () => {
  assert.equal(
    getNotificationActionUrl({ title: "Đơn online mới #96", actionUrl: null }, "service-staff"),
    "/staff/service-staff?section=onlineOrders",
  );
  assert.equal(
    getNotificationActionUrl({ title: "Thông báo hệ thống", actionUrl: null }, "service-staff"),
    "",
  );
});
