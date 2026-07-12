"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import LoginPage from "@/features/auth/components/LoginPage";
import { getDashboardPathForUser, getLegacyDashboardPathForRole, getUserRoleValue } from "@/features/auth/domain/roleAccess";
import { useAuth } from "@/features/auth/components/AuthContext";

export default function StaffPage() {
  const { isAuthenticated, loading, user } = useAuth();
  const router = useRouter();
  const namespacePath = getLegacyDashboardPathForRole(getUserRoleValue(user));
  const canAccessStaff = Boolean(isAuthenticated && namespacePath?.startsWith("/staff/"));

  useEffect(() => {
    if (loading || !canAccessStaff) return;

    const nextPath = getDashboardPathForUser(user, "/");
    if (nextPath && nextPath !== "/staff") {
      router.replace(nextPath);
    }
  }, [canAccessStaff, loading, router, user]);

  if (loading) return null;
  if (!canAccessStaff) return <LoginPage title="Đăng nhập nội bộ" />;
  return null;
}
