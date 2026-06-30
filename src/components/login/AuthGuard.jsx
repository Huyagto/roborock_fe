"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { getDashboardPathForUser } from "@/components/dashboard/roleAccess";
import { canAccessPath } from "@/shared/lib/access";
import { AuthProvider, useAuth } from "./AuthContext";
import LoginPage from "./LoginPage";

function GuardInner({ children, loginTitle }) {
  const { isAuthenticated, loading, user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading || !isAuthenticated || !user || !pathname) return;

    if (pathname === "/admin") {
      router.replace(getDashboardPathForUser(user, "/"));
      return;
    }

    if (pathname === "/staff") {
      router.replace(getDashboardPathForUser(user, "/"));
      return;
    }

    if ((pathname.startsWith("/admin") || pathname.startsWith("/staff")) && !canAccessPath(user, pathname)) {
      router.replace(getDashboardPathForUser(user, "/"));
    }
  }, [isAuthenticated, loading, pathname, router, user]);

  if (loading) return null;
  if (!isAuthenticated) return <LoginPage title={loginTitle} />;
  return children;
}

export default function AuthGuard({ children, loginTitle }) {
  return (
    <AuthProvider>
      <GuardInner loginTitle={loginTitle}>{children}</GuardInner>
    </AuthProvider>
  );
}
