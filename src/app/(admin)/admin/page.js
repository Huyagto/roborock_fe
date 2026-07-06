"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LoginPage from "@/components/login/LoginPage";
import { getDashboardPathForUser, getLegacyDashboardPathForRole, getUserRoleValue } from "@/components/dashboard/roleAccess";
import { useAuth } from "@/components/login/AuthContext";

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
  if (!canAccessAdmin) return <LoginPage title="Dang nhap noi bo" />;
  return null;
}
