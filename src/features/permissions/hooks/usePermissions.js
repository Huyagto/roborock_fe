import { useMemo } from "react";
import { useAuth } from "@/features/auth/components/AuthContext";

export function usePermissions() {
  const { user, refreshUser } = useAuth();
  const permissionsKey = (user?.permissions || []).join("\u001f");

  return useMemo(
    () => {
      const permissions = permissionsKey ? permissionsKey.split("\u001f") : [];

      return {
      permissions,
      can(permission) {
        if (!permission) return true;
        return permissions.includes(permission);
      },
      canAny(requiredPermissions = []) {
        if (!requiredPermissions.length) return true;
        return requiredPermissions.some((permission) => permissions.includes(permission));
      },
      canAll(requiredPermissions = []) {
        if (!requiredPermissions.length) return true;
        return requiredPermissions.every((permission) => permissions.includes(permission));
      },
      refreshPermissions: refreshUser,
      };
    },
    [permissionsKey, refreshUser],
  );
}
