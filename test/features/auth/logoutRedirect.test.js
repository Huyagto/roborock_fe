import assert from "node:assert/strict";
import test from "node:test";
import { getLogoutRedirectPath } from "../../../src/features/auth/logic/domain/logoutRedirect.js";

test("returns the matching internal login page after logout", () => {
  assert.equal(getLogoutRedirectPath("/admin/bod"), "/admin");
  assert.equal(getLogoutRedirectPath("/admin/system-admin?section=branches"), "/admin");
  assert.equal(getLogoutRedirectPath("/staff/warehouse-staff"), "/staff");
});

test("does not redirect customer pages after logout", () => {
  assert.equal(getLogoutRedirectPath("/"), null);
  assert.equal(getLogoutRedirectPath("/profile"), null);
});
