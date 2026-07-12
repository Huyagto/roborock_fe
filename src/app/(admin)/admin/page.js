"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LoginPage from "@/features/auth/components/LoginPage";
import { getDashboardPathForUser, getLegacyDashboardPathForRole, getUserRoleValue } from "@/features/auth/domain/roleAccess";
import { useAuth } from "@/features/auth/components/AuthContext";

export default function AdminPage() {
  const { isAuthenticated, loading, user } = useAuth();
  const router = useRouter();
  const namespacePath = getLegacyDashboardPathForRole(getUserRoleValue(user));
  const canAccessAdmin = Boolean(isAuthenticated && namespacePath?.startsWith("/admin/"));

  useEffect(() => {
    if (loading || !canAccessAdmin) return;

    const nextPath = getDashboardPathForUser(user, "/");
    if (nextPath && nextPath !== "/admin") {
      router.replace(nextPath);
    }
  }, [canAccessAdmin, loading, router, user]);

  if (loading) return null;
  if (!canAccessAdmin) return <LoginPage title="Đăng nhập nội bộ" />;
  return null;
}
