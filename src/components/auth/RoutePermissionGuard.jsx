"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/login/AuthContext";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { getFirstAllowedPath } from "@/shared/lib/access";

export default function RoutePermissionGuard({ permission, permissions, mode = "all", children }) {
  const { user } = useAuth();
  const access = usePermissions();
  const router = useRouter();
  const required = permissions || (permission ? [permission] : []);
  const allowed = mode === "any" ? access.canAny(required) : access.canAll(required);

  useEffect(() => {
    if (!user || allowed) return;
    router.replace(getFirstAllowedPath(user, "/unauthorized"));
  }, [allowed, router, user]);

  if (!user || !allowed) return null;

  return children;
}
