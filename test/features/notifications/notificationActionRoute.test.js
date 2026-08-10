import assert from "node:assert/strict";
import test from "node:test";
import {
  getStocktakingNotificationActionUrl,
} from "../../../src/features/notifications/logic/notificationActionRoute.js";

const notification = { entityType: "STOCKTAKING", entityId: 12 };

test("stocktaking notifications open the matching workflow for each internal role", () => {
  assert.equal(
    getStocktakingNotificationActionUrl(notification, "warehouse-staff"),
    "/staff/warehouse-staff?section=stocktake&view=list&stocktakingId=12",
  );
  assert.equal(
    getStocktakingNotificationActionUrl(notification, "supervisor"),
    "/admin/supervisor?section=approvals&view=warehouse-approvals&subview=stocktake&stocktakingId=12",
  );
  assert.equal(
    getStocktakingNotificationActionUrl(notification, "operations"),
    "/admin/operations?section=approvals&view=stocktake&stocktakingId=12",
  );
});

test("unrelated notifications do not receive a stocktaking workflow route", () => {
  assert.equal(
    getStocktakingNotificationActionUrl({ entityType: "ORDER", entityId: 12 }, "warehouse-staff"),
    "",
  );
});
