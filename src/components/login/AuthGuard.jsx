"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { getDashboardPathForUser, getLegacyDashboardPathForRole, getUserRoleValue } from "@/components/dashboard/roleAccess";
import { canAccessPath } from "@/shared/lib/access";
import { AuthProvider, useAuth } from "./AuthContext";

function GuardInner({ children, loginTitle }) {
  const { isAuthenticated, loading, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const roleValue = user ? getUserRoleValue(user) : "";
  const namespacePath = roleValue ? getLegacyDashboardPathForRole(roleValue) : null;
  const isProtectedPath = Boolean(pathname && (
    pathname.startsWith("/admin") || pathname.startsWith("/staff") || pathname.startsWith("/workbench")
  ));
  const isWrongRoleDashboard = Boolean(
    isProtectedPath
    && namespacePath
    && namespacePath !== "/"
    && pathname !== "/admin"
    && pathname !== "/staff"
    && pathname !== "/workbench"
    && pathname !== namespacePath
    && !pathname.startsWith(`${namespacePath}/`),
  );
  const isUnauthorizedPath = Boolean(user && isProtectedPath && (
    isWrongRoleDashboard || !canAccessPath(user, pathname)
  ));

  useEffect(() => {
    if (loading || isAuthenticated || !pathname) return;

    const currentPath =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search || ""}`
        : pathname;
    const loginUrl = `/login?redirect=${encodeURIComponent(currentPath)}`;
    router.replace(loginUrl);
  }, [isAuthenticated, loading, pathname, router]);

  useEffect(() => {
    if (loading || !isAuthenticated || !user || !pathname) return;
    const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
    const isStaffPath = pathname === "/staff" || pathname.startsWith("/staff/");

    if ((isAdminPath || isStaffPath) && namespacePath) {
      const shouldUseAdminNamespace = namespacePath.startsWith("/admin/");
      const shouldUseStaffNamespace = namespacePath.startsWith("/staff/");

      if ((isAdminPath && shouldUseStaffNamespace) || (isStaffPath && shouldUseAdminNamespace)) {
        router.replace(namespacePath);
        return;
      }

      if (isWrongRoleDashboard) {
        router.replace(namespacePath);
        return;
      }
    }

    if (pathname === "/admin") {
      const nextPath = namespacePath?.startsWith("/admin/") ? namespacePath : getDashboardPathForUser(user, "/");
      if (nextPath && nextPath !== pathname) {
        router.replace(nextPath);
      }
      return;
    }

    if (pathname === "/staff") {
      const nextPath = namespacePath?.startsWith("/staff/") ? namespacePath : getDashboardPathForUser(user, "/");
      if (nextPath && nextPath !== pathname) {
        router.replace(nextPath);
      }
      return;
    }

    if ((pathname.startsWith("/admin") || pathname.startsWith("/staff") || pathname.startsWith("/workbench")) && !canAccessPath(user, pathname)) {
      const nextPath = getDashboardPathForUser(user, "/");
      if (nextPath && nextPath !== pathname) {
        router.replace(nextPath);
      }
    }
  }, [isAuthenticated, isWrongRoleDashboard, loading, namespacePath, pathname, router, user]);

  if (loading) return null;
  if (!isAuthenticated) return null;
  if (isUnauthorizedPath) return null;
  return children;
}

export default function AuthGuard({ children, loginTitle }) {
  return (
    <AuthProvider>
      <GuardInner loginTitle={loginTitle}>{children}</GuardInner>
    </AuthProvider>
  );
}
