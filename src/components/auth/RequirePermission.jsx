"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/login/AuthContext";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { getFirstAllowedPath } from "@/shared/lib/access";

export default function RequirePermission({ permission, children }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;

    if (!can(permission)) {
      router.replace(getFirstAllowedPath(user, "/access-denied"));
    }
  }, [can, permission, router, user]);

  if (!user || !can(permission)) return null;

  return children;
}
