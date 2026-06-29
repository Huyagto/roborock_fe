"use client";

import { usePermissions } from "@/features/permissions/hooks/usePermissions";

export default function PermissionGuard({ permission, permissions, mode = "all", fallback = null, children }) {
  const access = usePermissions();
  const required = permissions || (permission ? [permission] : []);
  const allowed = mode === "any" ? access.canAny(required) : access.canAll(required);

  return allowed ? children : fallback;
}
