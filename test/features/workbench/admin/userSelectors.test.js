import assert from "node:assert/strict";
import test from "node:test";

import {
  getScopedUsers,
  getUserRoleOptions,
} from "../../../../src/features/workbench/sections/admin/model/userSelectors.js";

test("scoped users tolerate a non-array branches response", () => {
  const users = [{ id: 1, branches: [{ id: 10 }] }];

  assert.deepEqual(getScopedUsers({ canUseSupervisorViews: true, users, branches: {} }), []);
});

test("scoped users keep only users assigned to the current branches", () => {
  const users = [
    { id: 1, branches: [{ id: 10 }] },
    { id: 2, assignedBranches: [{ branchId: 20 }] },
  ];

  assert.deepEqual(
    getScopedUsers({ canUseSupervisorViews: true, users, branches: [{ id: 20 }] }),
    [users[1]],
  );
});

test("role options tolerate malformed API data", () => {
  assert.deepEqual(getUserRoleOptions({ roles: null, users: {} }), []);
});
