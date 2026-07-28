"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { getDashboardPathForUser, getLegacyDashboardPathForRole, getUserRoleValue } from "@/features/auth/logic/domain/roleAccess";
import { canAccessPath } from "@/shared/lib/access";
import AppRouteLoading from "@/shared/ui/feedback/AppRouteLoading";
import { AuthProvider, useAuth } from "./AuthContext";

function GuardInner({ children }) {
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
  const isNamespaceRoot = pathname === "/admin" || pathname === "/staff";
  const loadingVariant = pathname?.startsWith("/staff") ? "staff" : "admin";

  useEffect(() => {
    if (loading || isAuthenticated || !pathname || isNamespaceRoot) return;

    const currentPath =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search || ""}`
        : pathname;
    const portal = pathname.startsWith("/admin")
      ? "admin"
      : pathname.startsWith("/staff")
        ? "staff"
        : "customer";
    const loginUrl = `/login?redirect=${encodeURIComponent(currentPath)}&portal=${portal}`;
    router.replace(loginUrl);
  }, [isAuthenticated, isNamespaceRoot, loading, pathname, router]);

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

    if (!isNamespaceRoot && (pathname.startsWith("/admin") || pathname.startsWith("/staff")) && !canAccessPath(user, pathname)) {
      const nextPath = getDashboardPathForUser(user, "/");
      if (nextPath && nextPath !== pathname) {
        router.replace(nextPath);
      }
    }
  }, [isAuthenticated, isNamespaceRoot, isWrongRoleDashboard, loading, namespacePath, pathname, router, user]);

  if (loading) return <AppRouteLoading variant={loadingVariant} fullscreen immediate />;
  if (!isAuthenticated) {
    return isNamespaceRoot
      ? children
      : <AppRouteLoading variant={loadingVariant} fullscreen immediate />;
  }
  if (isUnauthorizedPath) return <AppRouteLoading variant={loadingVariant} fullscreen immediate />;
  return children;
}

export default function AuthGuard({ children }) {
  return (
    <AuthProvider>
      <GuardInner>{children}</GuardInner>
    </AuthProvider>
  );
}
